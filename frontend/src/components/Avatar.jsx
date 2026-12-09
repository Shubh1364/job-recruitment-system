import { avatarStyle, initialOf } from "../utils/format.js";

export default function Avatar({ name, size = "md" }) {
  return (
    <span className={`avatar avatar-${size}`} style={avatarStyle(name)} aria-hidden="true">
      {initialOf(name)}
    </span>
  );
}
