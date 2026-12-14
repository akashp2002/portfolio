/** Links to other sites open in a new tab. Links within the site don't. */
export const linkTo = (href: string) => (/^(\/(?!\/)|#|mailto:)/.test(href) ? { href } : { href, target: "_blank", rel: "noopener" });
