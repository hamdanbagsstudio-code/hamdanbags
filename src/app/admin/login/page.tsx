import Image from "next/image";
import { redirect } from "next/navigation";
import { signIn } from "@/app/admin/actions";
import ActionForm from "@/components/admin/ActionForm";
import { TextInput } from "@/components/admin/fields";
import { getAdmin } from "@/lib/session";

export default async function LoginPage() {
  if (await getAdmin()) redirect("/admin");
  return (
    <main className="min-h-dvh bg-brand-100 grid place-items-center p-4">
      <div className="w-full max-w-md bg-white bag-shape p-6 sm:p-10">
        <Image
          src="/images/logo-mark.png"
          alt=""
          width={600}
          height={349}
          priority
          unoptimized
          className="h-16 w-auto"
        />
        <h1 className="title-lg mt-6 mb-6">Admin sign in</h1>
        <ActionForm action={signIn} button="Sign in" buttonClass="btn w-full">
          <TextInput
            name="email"
            label="Email"
            type="email"
            autoComplete="username"
            maxLength={200}
            required
          />
          <TextInput
            name="password"
            label="Password"
            type="password"
            autoComplete="current-password"
            maxLength={200}
            required
          />
        </ActionForm>
      </div>
    </main>
  );
}
