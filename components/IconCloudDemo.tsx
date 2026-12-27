"use client";

import { IconCloud } from "@/components/ui/icon-cloud";

// visible on both light and dark backgrounds
const neutral = "64748b";

// [slug, color]. A color is given only where the brand color is hard to see.
const icons: [string, string?][] = [
  // Frontend
  ["html5"], ["css"], ["javascript"], ["typescript"], ["react"],
  ["nextdotjs", neutral], ["tailwindcss"], ["bootstrap"], ["jquery"],
  // Backend
  ["php"], ["laravel"], ["python"], ["django", "44b78b"], ["fastapi"],
  ["nodedotjs"], ["express", neutral],
  // Database
  ["mysql"], ["postgresql"], ["mongodb"], ["sqlite", "0f80cc"], ["firebase"],
  // Programming
  ["c"], ["cplusplus"], ["openjdk", neutral], ["dart"],
  // AI
  ["langchain"],
  // DevOps & tools
  ["docker"], ["git"], ["github", neutral], ["gitlab"], ["nginx"],
  ["linux"], ["vercel", neutral], ["figma"], ["postman"],
];

// outside the component, so the cloud does not reload its images on every render
const images = [
  "/images/profile.jpg",
  ...icons.map(
    ([slug, color]) => `https://cdn.simpleicons.org/${slug}${color ? `/${color}` : ""}`
  ),
  // file location: public/images/profile.jpg
  "/images/jahir.jpg",
];

export default function IconCloudDemo() {
  return (
    <div className="relative z-40 mx-auto my-14 flex w-full max-w-[460px] flex-col items-center bg-transparent lg:my-0">
      <div
        role="img"
        aria-label="Technology skills icon cloud"
        className="relative flex w-full justify-center bg-transparent scale-[1.35] transition-transform duration-500 lg:scale-[1.5] lg:hover:scale-[1.65] [&_canvas]:!h-auto [&_canvas]:!max-w-full [&_canvas]:!border-0 [&_canvas]:!bg-transparent [&_canvas]:!shadow-none"
      >
        <IconCloud images={images} showControl={false} />
      </div>
    </div>
  );
}