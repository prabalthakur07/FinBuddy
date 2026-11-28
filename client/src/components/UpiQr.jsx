import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { personalQrPayload } from "../lib/upi";

// Renders the payee's personal UPI QR (address + name, no amount), the same
// kind of QR people print at shops. Always dark-on-white so cameras read it.
function UpiQr({ upiId, name }) {
  const [src, setSrc] = useState("");

  useEffect(() => {
    let cancelled = false;
    QRCode.toDataURL(personalQrPayload({ upiId, name }), {
      errorCorrectionLevel: "H", // high, so the centre logo never blocks scanning
      margin: 1,
      width: 480,
      color: { dark: "#0f172a", light: "#ffffff" },
    })
      .then((url) => !cancelled && setSrc(url))
      .catch(() => !cancelled && setSrc(""));
    return () => {
      cancelled = true;
    };
  }, [upiId, name]);

  return (
    <div className="relative mx-auto w-full max-w-[220px] rounded-3xl bg-white p-3 shadow-card ring-1 ring-black/5">
      {src ? (
        <img src={src} alt={`UPI QR code for ${name} (${upiId})`} className="animate-pop aspect-square w-full" />
      ) : (
        <div className="skeleton aspect-square w-full" />
      )}
      <span className="absolute left-1/2 top-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-xl bg-emerald-700 text-lg font-extrabold text-white ring-4 ring-white">₹</span>
    </div>
  );
}

export default UpiQr;
