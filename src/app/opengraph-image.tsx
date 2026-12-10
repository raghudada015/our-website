import { ImageResponse } from "next/og";

export const alt =
  "Pujya Shree Raghu Dada — Vedic Astrologer, Vastu & Bhagwatacharya";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          backgroundColor: "#FAF6F0",
          padding: 36,
          fontFamily: "Georgia, 'Times New Roman', serif",
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            backgroundColor: "#F3ECE1",
            border: "2px solid #C88A2B",
            borderRadius: 18,
            overflow: "hidden",
          }}
        >
          {/* Deep Kumkum Top Accent Bar */}
          <div
            style={{
              width: "100%",
              height: 14,
              display: "flex",
              backgroundColor: "#7A1C1C",
            }}
          />

          {/* Main Editorial Card Body */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              textAlign: "center",
              padding: "36px 64px 20px",
            }}
          >
            {/* Eyebrow */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                fontSize: 18,
                fontWeight: 700,
                letterSpacing: "0.24em",
                color: "#C88A2B",
                fontFamily: "sans-serif",
              }}
            >
              RADHE RADHE • JAY DWARKADHISH
            </div>

            {/* Main Title */}
            <div
              style={{
                display: "flex",
                marginTop: 22,
                fontSize: 64,
                fontWeight: 700,
                lineHeight: 1.12,
                color: "#231B15",
              }}
            >
              Pujya Shree Raghu Dada
            </div>

            {/* Subtitle */}
            <div
              style={{
                display: "flex",
                marginTop: 18,
                fontSize: 28,
                fontWeight: 500,
                lineHeight: 1.3,
                color: "#5C4E44",
                fontFamily: "sans-serif",
              }}
            >
              Youngster Bhagwatacharya, Vedic Astrologer &amp; Ritual Guide
            </div>

            {/* Lineage Divider */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 16,
                marginTop: 26,
                marginBottom: 20,
              }}
            >
              <div
                style={{
                  width: 72,
                  height: 1,
                  backgroundColor: "#C88A2B",
                }}
              />
              <div
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: 999,
                  backgroundColor: "#7A1C1C",
                }}
              />
              <div
                style={{
                  width: 72,
                  height: 1,
                  backgroundColor: "#C88A2B",
                }}
              />
            </div>

            {/* Lineage Line */}
            <div
              style={{
                display: "flex",
                fontSize: 22,
                fontStyle: "italic",
                color: "#5C4E44",
              }}
            >
              Son of Bhagwatacharya Pujya Shree Harshad Dada
            </div>
          </div>

          {/* Bottom Offerings Strip (Zero Fixed Pooja/Katha Prices) */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              borderTop: "1px solid #E2D5C1",
              backgroundColor: "#FAF6F0",
              padding: "20px 40px",
              gap: 18,
              fontFamily: "sans-serif",
              fontSize: 19,
              fontWeight: 600,
              color: "#231B15",
            }}
          >
            <span style={{ color: "#7A1C1C" }}>
              Astrology &amp; Vastu Consultations (India &amp; Worldwide)
            </span>
            <span style={{ color: "#C88A2B" }}>•</span>
            <span>Pooja, Live NRI E-Pooja &amp; Shrimad Bhagwat Katha</span>
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
