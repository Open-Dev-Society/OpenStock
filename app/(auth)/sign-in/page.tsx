import { getTranslations } from "next-intl/server";
import AuthFrame from "@/components/site-pages/auth/AuthFrame";
import SignInForm from "@/components/site-pages/auth/SignInForm";

export default async function SignInPage() {
    const t = await getTranslations("SignIn");
    return (
        <AuthFrame title={t("title")} lede={t("subtitle")}>
            <SignInForm />
        </AuthFrame>
    );
}
