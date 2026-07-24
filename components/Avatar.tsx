interface AvatarProps {
  name: string;
  size?: number;
  gradient?: string;
  fontSize?: number;
}

export default function Avatar({
  name,
  size = 40,
  gradient = "linear-gradient(135deg,#7C3AED,#EC4899)",
  fontSize = 15,
}: AvatarProps) {
  const initial = name?.charAt(0).toUpperCase() ?? "?";
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        background: gradient,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: "white",
        fontWeight: 700,
        fontSize,
        flexShrink: 0,
      }}
    >
      {initial}
    </div>
  );
}
