-- Store details. Always exactly one row.
create table settings (
  id                 int primary key default 1 check (id = 1),
  name               text not null,
  tagline            text not null default '',
  email              text not null,
  phone              text not null default '',
  address            text not null default '',
  hours              text not null default '',
  instagram          text not null default '',
  shipping_fee       int  not null check (shipping_fee >= 0),
  -- null: no free shipping
  free_shipping_from int  check (free_shipping_from > 0),
  updated_at         timestamptz not null default now()
);

-- Page wording and photos, one row per page ("home", "about").
create table content (
  key        text primary key,
  data       jsonb not null,
  updated_at timestamptz not null default now()
);

create table policies (
  slug     text primary key check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title    text not null,
  intro    text not null default '',
  draft    boolean not null default true,
  sections jsonb not null default '[]',
  position int not null default 0
);

create table categories (
  id       int generated always as identity primary key,
  slug     text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name     text not null unique,
  blurb    text not null default '',
  image    text not null default '',
  position int not null default 0
);

create table products (
  id             int generated always as identity primary key,
  slug           text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name           text not null,
  subtitle       text not null default '',
  category_id    int not null references categories (id) on delete restrict,
  -- whole rupees
  price          int not null check (price > 0),
  original_price int check (original_price > price),
  badge          text check (badge in ('Bestseller', 'New Arrival', 'Limited Edition')),
  description    text not null default '',
  dimensions     text not null default '',
  material       text not null default '',
  -- Cloudinary URLs, main photo first
  images         text[] not null default '{}',
  active         boolean not null default true,
  position       int not null default 0,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);
create index products_category_idx on products (category_id);

-- Stock is counted per colour.
create table product_colors (
  product_id int not null references products (id) on delete cascade,
  name       text not null,
  hex        text not null check (hex ~ '^#[0-9A-Fa-f]{6}$'),
  stock      int not null default 0 check (stock >= 0),
  position   int not null default 0,
  primary key (product_id, name)
);

create table promos (
  code        text primary key check (code = upper(code)),
  percent     int not null check (percent between 1 and 90),
  min_order   int not null default 0 check (min_order >= 0),
  ends_at     timestamptz,
  active      boolean not null default true,
  -- show the code in the bar at the top of the site
  show_banner boolean not null default false
);

create table customers (
  id         int generated always as identity primary key,
  email      text not null unique check (email = lower(email)),
  name       text not null,
  phone      text not null,
  created_at timestamptz not null default now()
);

create sequence order_number_seq start 1001;

create table orders (
  id                  uuid primary key default gen_random_uuid(),
  number              text not null unique default 'HB-' || nextval('order_number_seq'),
  -- made by the browser, so a repeated click cannot create a second order
  request_id          uuid not null unique,
  customer_id         int not null references customers (id) on delete restrict,
  status              text not null default 'pending'
                      check (status in ('pending', 'paid', 'shipped', 'delivered', 'cancelled')),
  -- contact and address as given for this order
  name                text not null,
  email               text not null,
  phone               text not null,
  address             jsonb not null,
  subtotal            int not null,
  promo_code          text,
  discount            int not null default 0,
  shipping            int not null,
  total               int not null check (total >= 0),
  razorpay_order_id   text unique,
  razorpay_payment_id text unique,
  courier             text not null default '',
  tracking_number     text not null default '',
  created_at          timestamptz not null default now(),
  paid_at             timestamptz,
  shipped_at          timestamptz,
  delivered_at        timestamptz,
  cancelled_at        timestamptz
);
create index orders_created_idx on orders (created_at desc);
create index orders_status_idx on orders (status, created_at desc);
create index orders_customer_idx on orders (customer_id);

create table order_items (
  id         int generated always as identity primary key,
  order_id   uuid not null references orders (id) on delete cascade,
  product_id int references products (id) on delete set null,
  -- name and price as they were when the order was placed
  name       text not null,
  color      text not null,
  price      int not null,
  quantity   int not null check (quantity > 0)
);
create index order_items_order_idx on order_items (order_id);
create index order_items_product_idx on order_items (product_id);

create table admins (
  id            int generated always as identity primary key,
  email         text not null unique check (email = lower(email)),
  name          text not null,
  password_hash text not null,
  created_at    timestamptz not null default now()
);

-- Only a hash of each sign-in token is stored.
create table admin_sessions (
  token_hash text primary key,
  admin_id   int not null references admins (id) on delete cascade,
  expires_at timestamptz not null
);
create index admin_sessions_admin_idx on admin_sessions (admin_id);

create table rate_limits (
  key       text primary key,
  hits      int not null,
  resets_at timestamptz not null
);

-- Counts one attempt. Returns false once the limit is passed.
create function hit_rate_limit(p_key text, p_limit int, p_seconds int)
returns boolean language plpgsql as $$
declare v_hits int;
begin
  insert into rate_limits as r (key, hits, resets_at)
  values (p_key, 1, now() + make_interval(secs => p_seconds))
  on conflict (key) do update set
    hits      = case when r.resets_at <= now() then 1 else r.hits + 1 end,
    resets_at = case when r.resets_at <= now() then excluded.resets_at else r.resets_at end
  returning hits into v_hits;

  -- Occasional tidy-up, so no scheduled job has to wake the database.
  if random() < 0.05 then
    delete from rate_limits where resets_at < now() - interval '1 minute';
    delete from admin_sessions where expires_at < now();
  end if;
  return v_hits <= p_limit;
end $$;

-- Prices, discount, shipping and stock all come from the database, never from the browser.
-- Stock is only taken when the order is paid, so unpaid orders cannot empty the shop.
create function place_order(
  p_request_id uuid,
  p_customer   jsonb,  -- {name, email, phone, address: {...}}
  p_items      jsonb,  -- [{id, color, qty}]
  p_promo      text,
  p_expected   int     -- total the customer saw
) returns jsonb language plpgsql as $$
declare
  v_settings settings;
  v_promo    promos;
  v_order    orders;
  v_customer int;
  v_lines    jsonb;
  v_wanted   int;
  v_found    int;
  v_short    text;
  v_subtotal int;
  v_discount int := 0;
  v_shipping int;
begin
  -- Two copies of the same request wait for each other here.
  perform pg_advisory_xact_lock(hashtextextended(p_request_id::text, 0));
  select * into v_order from orders where request_id = p_request_id;
  if found then
    return jsonb_build_object('number', v_order.number, 'subtotal', v_order.subtotal,
      'discount', v_order.discount, 'shipping', v_order.shipping, 'total', v_order.total);
  end if;

  -- The same bag and colour listed twice counts as one line.
  select coalesce(jsonb_agg(jsonb_build_object('id', id, 'color', color, 'qty', qty)), '[]')
    into v_lines
    from (select i.id, i.color, sum(i.qty)::int as qty
          from jsonb_to_recordset(p_items) as i(id int, color text, qty int)
          group by 1, 2) l;
  v_wanted := jsonb_array_length(v_lines);

  select count(*), coalesce(sum(p.price * w.qty), 0),
         min(p.name || ' in ' || c.name) filter (where c.stock < w.qty)
    into v_found, v_subtotal, v_short
    from jsonb_to_recordset(v_lines) as w(id int, color text, qty int)
    join products p on p.id = w.id and p.active
    join product_colors c on c.product_id = p.id and c.name = w.color;

  if v_wanted = 0 or v_found <> v_wanted then
    return jsonb_build_object('error', 'unavailable');
  end if;
  if v_short is not null then
    return jsonb_build_object('error', 'stock', 'item', v_short);
  end if;

  if p_promo is not null then
    select * into v_promo from promos
      where code = upper(p_promo) and active and (ends_at is null or ends_at > now())
        and min_order <= v_subtotal;
    if not found then
      return jsonb_build_object('error', 'promo');
    end if;
    v_discount := round(v_subtotal * v_promo.percent / 100.0);
  end if;

  select * into strict v_settings from settings where id = 1;
  v_shipping := case when v_subtotal >= v_settings.free_shipping_from then 0
                     else v_settings.shipping_fee end;

  if v_subtotal - v_discount + v_shipping <> p_expected then
    return jsonb_build_object('error', 'total');
  end if;

  -- Anyone can type any email, so an existing customer's details are never overwritten.
  insert into customers (email, name, phone)
    values (lower(p_customer->>'email'), p_customer->>'name', p_customer->>'phone')
    on conflict (email) do update set email = excluded.email
    returning id into v_customer;

  insert into orders (request_id, customer_id, name, email, phone, address,
                      subtotal, promo_code, discount, shipping, total)
    values (p_request_id, v_customer, p_customer->>'name', lower(p_customer->>'email'),
            p_customer->>'phone', p_customer->'address',
            v_subtotal, v_promo.code, v_discount, v_shipping,
            v_subtotal - v_discount + v_shipping)
    returning * into v_order;

  insert into order_items (order_id, product_id, name, color, price, quantity)
    select v_order.id, p.id, p.name, w.color, p.price, w.qty
    from jsonb_to_recordset(v_lines) as w(id int, color text, qty int)
    join products p on p.id = w.id;

  return jsonb_build_object('number', v_order.number, 'subtotal', v_order.subtotal,
    'discount', v_order.discount, 'shipping', v_order.shipping, 'total', v_order.total);
end $$;

-- Moves an order along and keeps stock right. Returns null, or the reason it could not.
create function set_order_status(
  p_id uuid, p_status text, p_courier text default '', p_tracking text default ''
) returns text language plpgsql as $$
declare
  v_from  text;
  v_items int;
  v_taken int;
begin
  select status into v_from from orders where id = p_id for update;
  if not found then return 'missing'; end if;
  if (v_from, p_status) not in (
    ('pending', 'paid'), ('pending', 'cancelled'),
    ('paid', 'shipped'), ('paid', 'cancelled'), ('shipped', 'delivered')
  ) then
    return 'not_allowed';
  end if;

  if p_status = 'paid' then
    -- Lock in a fixed order so two orders cannot block each other.
    perform 1 from product_colors c
      join order_items i on i.product_id = c.product_id and i.color = c.name
      where i.order_id = p_id order by c.product_id, c.name for update of c;
    select count(*) into v_items from order_items where order_id = p_id;
    select count(*) into v_taken from order_items i
      join product_colors c on c.product_id = i.product_id and c.name = i.color
      where i.order_id = p_id and c.stock >= i.quantity;
    if v_items <> v_taken then return 'stock'; end if;
    update product_colors c set stock = c.stock - i.quantity
      from order_items i
      where i.order_id = p_id and i.product_id = c.product_id and i.color = c.name;
  elsif v_from = 'paid' and p_status = 'cancelled' then
    update product_colors c set stock = c.stock + i.quantity
      from order_items i
      where i.order_id = p_id and i.product_id = c.product_id and i.color = c.name;
  end if;

  -- So an edit form opened before this cannot put the old stock back.
  if p_status = 'paid' or v_from = 'paid' then
    update products set updated_at = clock_timestamp()
      where id in (select product_id from order_items where order_id = p_id);
  end if;

  update orders set
    status          = p_status,
    courier         = case when p_status = 'shipped' then p_courier else courier end,
    tracking_number = case when p_status = 'shipped' then p_tracking else tracking_number end,
    paid_at         = case when p_status = 'paid' then now() else paid_at end,
    shipped_at      = case when p_status = 'shipped' then now() else shipped_at end,
    delivered_at    = case when p_status = 'delivered' then now() else delivered_at end,
    cancelled_at    = case when p_status = 'cancelled' then now() else cancelled_at end
  where id = p_id;
  return null;
end $$;
