import CreateContactModal from "../Components/CreateContactModal";
import { submitPublicSparkleApi } from "../services/sparkleInquiryService";
import "../assets/CSS/PublicContactForm.css";

// Images live in /public/assets/images/site (same folder the /form page uses).
const cityToppersLogo = "/assets/images/site/logo__1_-removebg-preview.png";

// Public form opened by typing /city-sparkle in the address bar (no login).
// It is the SAME form (same fields) as /form, but every submission is saved
// only in the admin panel -> "Sparkle Inquire". Nothing goes to Guest List.
export default function PublicSparkleForm() {
  return (
    <div className="cityForm">
      <header className="cityFormHeader">
        <img
          src={cityToppersLogo}
          alt="City Toppers - Meet Greet Repeat"
          className="cityFormLogo"
        />
        <div className="cityFormParv">
          <span className="cityFormParvHindi">City Sparkle</span>
        </div>
      </header>

      <main className="cityFormBody">
        <CreateContactModal
          publicMode
          hideEntryType
          onClose={() => {}}
          submitApi={submitPublicSparkleApi}
          heading="CITY SPARKLE — INQUIRY"
          thanksNote="Our team will review your inquiry and contact you shortly on the WhatsApp number you have provided."
        />
      </main>
    </div>
  );
}
