import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import AuthFrame from "@/components/site-pages/auth/AuthFrame";
import ResetPasswordForm from "@/components/site-pages/auth/ResetPasswordForm";

export default async function ResetPasswordPage() {
    const t = await getTranslations("ResetPassword");
    return (
        <AuthFrame title={t("title")} lede={t("subtitle")}>
            {/* useSearchParams (the token) needs a Suspense boundary */}
            <Suspense fallback={<p className="ok-meta">{t("loading")}</p>}>
                <ResetPasswordForm />
            </Suspense>
        </AuthFrame>
    );
}
