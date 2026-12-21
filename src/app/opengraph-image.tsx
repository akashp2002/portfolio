import { profile } from "@/content/profile";
import { shareImage, shareSize } from "@/lib/share-image";

export const alt = `${profile.name}, ${profile.role}`;
export const size = shareSize;
export const contentType = "image/png";

export default function OpengraphImage() {
  return shareImage({ title: profile.headline, line: profile.pitch, foot: `${profile.name}, ${profile.role}` });
}
