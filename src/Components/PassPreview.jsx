import { useEffect, useMemo, useRef, useState } from "react";
import {
  FaAward,
  FaBuilding,
  FaCalendarCheck,
  FaInfoCircle,
  FaPhoneAlt,
  FaShieldAlt,
  FaUser,
  FaUsers,
} from "react-icons/fa";

import parvLogo from "../assets/images/pass/parv-logo-maroon.png";
import associationLogos from "../assets/images/pass/association-logos.png";
import supporterLogos from "../assets/images/pass/supporter-logos.png";
import "../assets/CSS/Ticket.css";
import "../assets/CSS/PassPreview.css";

// Live preview of the guest pass (same markup / CSS as Components/GuestPass.jsx) shown next to
// the pass image uploads in Create / Edit Event (tab 2). It uses the picked (not yet saved)
// files, else the images the event already has, else the website defaults, with sample guest
// data, so the person sees how the pass will look before saving.
//
//   imageEdits { [key]: { file: File | null, removed: boolean } }
//   existing   { [key]: url }   (what the event already has, edit mode)

// picked file -> temporary url; removed -> ""; else the saved url
const useImageSrc = (edit, existingUrl) => {
  const file = edit?.file || null;
  const removed = Boolean(edit?.removed);
  const objectUrl = useMemo(() => (file ? URL.createObjectURL(file) : ""), [file]);
  useEffect(() => () => objectUrl && URL.revokeObjectURL(objectUrl), [objectUrl]);
  return objectUrl || (removed ? "" : existingUrl || "");
};

// Fake QR (only to fill the place of the real one in the preview)
const SampleQr = () => {
  const size = 21;
  const cells = [];
  const finder = (x, y) =>
    (x < 7 && y < 7) || (x > size - 8 && y < 7) || (x < 7 && y > size - 8);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      let on;
      if (finder(x, y)) {
        const fx = x < 7 ? x : x - (size - 7);
        const fy = y < 7 ? y : y - (size - 7);
        on = fx === 0 || fx === 6 || fy === 0 || fy === 6 || (fx >= 2 && fx <= 4 && fy >= 2 && fy <= 4);
      } else {
        on = ((x * 7 + y * 13 + x * y) % 5) < 2;
      }
      if (on) cells.push(<rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" />);
    }
  }
  return (
    <svg className="pass__qr" viewBox={`0 0 ${size} ${size}`} shapeRendering="crispEdges" aria-label="Sample QR">
      <rect width={size} height={size} fill="#fff" />
      <g fill="#111">{cells}</g>
    </svg>
  );
};

const VIEWS = {
  phone: { label: "Phone", width: 400 },
  desktop: { label: "Desktop", width: 1000 },
};

export default function PassPreview({ imageEdits = {}, existing = {}, title = "" }) {
  const [view, setView] = useState("phone");
  const frameRef = useRef(null);
  const innerRef = useRef(null);
  const [scale, setScale] = useState(1);
  const [innerHeight, setInnerHeight] = useState(700);
  const naturalWidth = VIEWS[view].width;

  const bgDesktop = useImageSrc(imageEdits.passBgDesktop, existing.passBgDesktop);
  const bgMobile = useImageSrc(imageEdits.passBgMobile, existing.passBgMobile);
  const logo = useImageSrc(imageEdits.passLogo, existing.passLogo);
  const association = useImageSrc(imageEdits.passAssociationLogos, existing.passAssociationLogos);
  const supporters = useImageSrc(imageEdits.passSupporterLogos, existing.passSupporterLogos);

  // same rule as the real pass: on phones the mobile picture, else the desktop one
  const bgUrl = (view === "phone" ? bgMobile || bgDesktop : bgDesktop || bgMobile) || "";
  const passStyle = bgUrl
    ? { backgroundImage: `url("${bgUrl}")`, backgroundSize: "cover", backgroundPosition: "center top" }
    : undefined;

  // scale the real-size pass down to the width of the preview box
  useEffect(() => {
    const frame = frameRef.current;
    if (!frame || typeof ResizeObserver === "undefined") return undefined;
    const update = () => setScale(Math.min(1, frame.clientWidth / naturalWidth) || 1);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(frame);
    return () => ro.disconnect();
  }, [naturalWidth]);

  useEffect(() => {
    const inner = innerRef.current;
    if (!inner || typeof ResizeObserver === "undefined") return undefined;
    const ro = new ResizeObserver(() => setInnerHeight(inner.offsetHeight));
    ro.observe(inner);
    setInnerHeight(inner.offsetHeight);
    return () => ro.disconnect();
  }, [view]);

  return (
    <div className="passPreview">
      <div className="passPreview__tabs" role="tablist" aria-label="Preview size">
        {Object.entries(VIEWS).map(([key, v]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={view === key}
            className={`passPreview__tab ${view === key ? "passPreview__tab--active" : ""}`}
            onClick={() => setView(key)}
          >
            {v.label}
          </button>
        ))}
      </div>

      <div ref={frameRef} className="passPreview__frame" style={{ height: innerHeight * scale }}>
        <div
          ref={innerRef}
          className="passPreview__inner"
          style={{ width: naturalWidth, transform: `scale(${scale})` }}
        >
          <div className="pass pass--preview" style={passStyle}>
            <div className="pass__ticket">
              <div className="pass__top">
                <span className="pass__chip">
                  <FaAward className="pass__chipIcon" />
                  OFFICIAL GUEST PASS
                </span>
                <img className="pass__logo" src={logo || parvLogo} alt={title || "Event"} />
                <p className="pass__sub">
                  <FaCalendarCheck className="pass__icon" />
                  Event Entry Pass
                </p>

                <span className="pass__chip pass__chip--grey pass__chip--block">IN ASSOCIATION WITH</span>
                <img className="pass__partners" src={association || associationLogos} alt="In association with" />

                <div className="pass__tear" />
              </div>

              <div className="pass__bottom">
                <dl className="pass__rows">
                  <div>
                    <dt><FaUser className="pass__icon" />Guest Name</dt>
                    <dd>Sample Guest</dd>
                  </div>
                  <div>
                    <dt><FaBuilding className="pass__icon" />Company/ Brand</dt>
                    <dd>Sample Company</dd>
                  </div>
                  <div>
                    <dt><FaPhoneAlt className="pass__icon" />Mobile</dt>
                    <dd>9876543210</dd>
                  </div>
                  <div>
                    <dt><FaUsers className="pass__icon" />Allowed Entry</dt>
                    <dd> 2</dd>
                  </div>
                </dl>

                <div className="pass__qrBox">
                  <SampleQr />
                </div>

                <p className="pass__codeLabel">BOOKING / VERIFICATION CODE</p>
                <p className="pass__code">12345678</p>
                <p className="pass__badge">
                  <FaShieldAlt className="pass__badgeIcon" />
                  Valid Entry Pass
                </p>

                <span className="pass__chip pass__chip--grey pass__chip--block pass__chip--supported">
                  SUPPORTED BY
                </span>
                <img className="pass__partners" src={supporters || supporterLogos} alt="Event supporters" />
              </div>
            </div>

            <p className="pass__note">
              <FaInfoCircle className="pass__noteIcon" />
              <span>
                Please Keep this screen ready and present the QR code at the reception / gate check-in for instant
                verification.
              </span>
            </p>
          </div>
        </div>
      </div>
      <p className="passPreview__hint">Sample data. Updates as soon as you pick an image.</p>
    </div>
  );
}
