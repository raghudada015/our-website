import { ImageResponse } from "next/og";

export const size = {
  width: 64,
  height: 64,
};

export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#7A1C1C",
          padding: 4,
          borderRadius: 12,
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            border: "2px solid #C88A2B",
            borderRadius: 9,
          }}
        >
          <div
            style={{
              width: 5,
              height: 5,
              borderRadius: 999,
              backgroundColor: "#C88A2B",
              marginBottom: 2,
            }}
          />
          <div
            style={{
              display: "flex",
              fontFamily: "Georgia, 'Times New Roman', serif",
              fontSize: 27,
              fontWeight: 700,
              letterSpacing: 1,
              lineHeight: 1,
              color: "#FAF6F0",
            }}
          >
            RD
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
