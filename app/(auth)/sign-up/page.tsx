import { getTranslations } from "next-intl/server";
import AuthFrame from "@/components/site-pages/auth/AuthFrame";
import SignUpForm from "@/components/site-pages/auth/SignUpForm";

export default async function SignUpPage() {
    const t = await getTranslations("SignUp");
    return (
        <AuthFrame title={t("title")} lede={t("subtitle")}>
            <SignUpForm />
        </AuthFrame>
    );
}
