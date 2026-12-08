export interface SendOtpResult {
  sent: boolean;
  provider: "resend" | "dev-console";
  devCode?: string;
}

/**
 * Sends a 6-digit login OTP to the user's email via Resend API (if RESEND_API_KEY is configured).
 * In local development without RESEND_API_KEY, logs the OTP cleanly and returns `devCode` for testing.
 */
export async function sendOtpEmail(email: string, code: string): Promise<SendOtpResult> {
  const resendKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.MAIL_FROM?.trim() || "Lao English Trainer <onboarding@resend.dev>";

  if (!resendKey) {
    console.log(`[Email OTP] Code for ${email}: ${code}`);
    return {
      sent: true,
      provider: "dev-console",
      devCode: process.env.NODE_ENV === "production" ? undefined : code,
    };
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${resendKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [email],
      subject: `ລະຫັດເຂົ້າສູ່ລະບົບ: ${code} — ຝຶກພາສາອັງກິດ`,
      html: `
        <div style="font-family: 'Noto Sans Lao', sans-serif; max-width: 440px; margin: 0 auto; padding: 24px;">
          <h2 style="margin: 0 0 12px; color: #0071E3;">ຝຶກພາສາອັງກິດ</h2>
          <p style="color: #333; font-size: 14px;">ລະຫັດຢືນຢັນເພື່ອເຂົ້າສູ່ລະບົບ ແລະ ຊິງຄ໌ປະຫວັດການຮຽນຂອງເຈົ້າແມ່ນ:</p>
          <div style="font-size: 32px; font-weight: 800; letter-spacing: 6px; padding: 16px; background: #F5F5F7; border-radius: 8px; text-align: center; color: #1D1D1F; margin: 16px 0;">
            ${code}
          </div>
          <p style="color: #6E6E73; font-size: 12px;">ລະຫັດນີ້ມີອາຍຸ 10 ນາທີ. ຖ້າເຈົ້າບໍ່ໄດ້ຂໍລະຫັດນີ້ ສາມາດຂ້າມອີເມວນີ້ໄດ້ເລີຍ.</p>
        </div>
      `,
    }),
  });

  if (!res.ok) {
    throw new Error(`Resend API error (${res.status})`);
  }

  return { sent: true, provider: "resend" };
}
