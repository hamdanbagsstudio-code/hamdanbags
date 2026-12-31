-- Saves a bag and its colours together. p_id null adds a new bag.
-- Returns the bag's id, or null if it changed (or was deleted) since p_version was read.
create function save_product(p_id int, p_version text, p jsonb)
returns int language plpgsql as $$
declare
  v_id     int;
  v_images text[] := array(select jsonb_array_elements_text(p->'images'));
begin
  if p_id is null then
    insert into products (slug, name, subtitle, category_id, price, original_price, badge,
                          description, dimensions, material, images, active, position)
      values (p->>'slug', p->>'name', p->>'subtitle', (p->>'categoryId')::int,
              (p->>'price')::int, (p->>'originalPrice')::int, p->>'badge',
              p->>'description', p->>'dimensions', p->>'material', v_images,
              (p->>'active')::boolean, (p->>'position')::int)
      returning id into v_id;
  else
    -- The web address (slug) stays the same, so shared links keep working.
    update products set
        name = p->>'name', subtitle = p->>'subtitle', category_id = (p->>'categoryId')::int,
        price = (p->>'price')::int, original_price = (p->>'originalPrice')::int,
        badge = p->>'badge', description = p->>'description', dimensions = p->>'dimensions',
        material = p->>'material', images = v_images, active = (p->>'active')::boolean,
        position = (p->>'position')::int, updated_at = clock_timestamp()
      where id = p_id and updated_at = p_version::timestamptz
      returning id into v_id;
    if v_id is null then return null; end if;
  end if;

  delete from product_colors where product_id = v_id
    and name not in (select c->>'name' from jsonb_array_elements(p->'colors') c);
  insert into product_colors (product_id, name, hex, stock, position)
    select v_id, c->>'name', c->>'hex', (c->>'stock')::int, n
      from jsonb_array_elements(p->'colors') with ordinality as t(c, n)
    on conflict (product_id, name) do update
      set hex = excluded.hex, stock = excluded.stock, position = excluded.position;
  return v_id;
end $$;
