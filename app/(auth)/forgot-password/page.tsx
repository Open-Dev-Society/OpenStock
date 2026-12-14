import { getTranslations } from "next-intl/server";
import AuthFrame from "@/components/site-pages/auth/AuthFrame";
import ForgotPasswordForm from "@/components/site-pages/auth/ForgotPasswordForm";

export default async function ForgotPasswordPage() {
    const t = await getTranslations("ForgotPassword");
    return (
        <AuthFrame title={t("title")} lede={t("subtitle")}>
            <ForgotPasswordForm />
        </AuthFrame>
    );
}
