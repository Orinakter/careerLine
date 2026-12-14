# Asset Credits & Licensing

All photography in this project is sourced from **Pexels** and used under the
[Pexels License](https://www.pexels.com/license/). The license permits free use
— including commercial use — and does **not** require attribution. We credit
each photographer here anyway as good practice.

No images were taken from Google Images, Pinterest, social media, or other
sources with unclear licensing. No watermarked assets are used.

## Downloaded assets

All files live under `public/images/` and are served locally. Source files were
downloaded at up to 1800 px wide, cropped to their display aspect ratio,
converted to WebP (quality 80) with `sharp`, and stripped of metadata.

| # | Local file | Source (Pexels photo page) | Photographer | License | Attribution | Used in |
| - | ---------- | -------------------------- | ------------ | ------- | ----------- | ------- |
| 1 | `hero/hero-team-collaboration.webp` | https://www.pexels.com/photo/3184291/ | fauxels | Pexels License | Not required; credited here | Home page hero |
| 2 | `editorial/remote-work-focus.webp` | https://www.pexels.com/photo/4050291/ | Vlada Karpovich | Pexels License | Not required; credited here | Home "How CareerLine works" card; Jobs page sidebar promo |
| 3 | `editorial/team-meeting.webp` | https://www.pexels.com/photo/1181406/ | Christina Morillo | Pexels License | Not required; credited here | Companies page banner |
| 4 | `editorial/interview-conversation.webp` | https://www.pexels.com/photo/1181605/ | Christina Morillo | Pexels License | Not required; credited here | Home "How CareerLine works" image card |
| 5 | `team/recruiter-team.webp` | https://www.pexels.com/photo/3184438/ | fauxels | Pexels License | Not required; credited here | Home recruiter band |
| 6 | `companies/company-workshop.webp` | https://www.pexels.com/photo/3184293/ | fauxels | Pexels License | Not required; credited here | Company cards and company/job detail covers (derived by company id) |
| 7 | `companies/company-strategy.webp` | https://www.pexels.com/photo/3184292/ | fauxels | Pexels License | Not required; credited here | Company cards and company/job detail covers (derived by company id) |
| 8 | `companies/company-roundtable.webp` | https://www.pexels.com/photo/7688336/ | Kindel Media | Pexels License | Not required; credited here | Company cards and company/job detail covers (derived by company id) |
| 9 | `companies/company-one-on-one.webp` | https://www.pexels.com/photo/1181719/ | Christina Morillo | Pexels License | Not required; credited here | Company cards and company/job detail covers (derived by company id) |
| 10 | `companies/company-studio-desk.webp` | https://www.pexels.com/photo/4050347/ | Vlada Karpovich | Pexels License | Not required; credited here | Company cards and company/job detail covers (derived by company id) |
| 11 | `companies/company-teamwork.webp` | https://www.pexels.com/photo/3184325/ | fauxels | Pexels License | Not required; credited here | Company cards and company/job detail covers (derived by company id) |
| 12 | `auth/auth-workspace.webp` | https://www.pexels.com/photo/380769/ | Marc Mueller | Pexels License | Not required; credited here | Login and registration side panel |

## Licensing verification

- Each photo page was opened and checked for the photographer credit and
  Pexels License before download.
- The Pexels License allows free use, modification, and commercial use without
  attribution. It does not allow selling unmodified copies or implying that
  people or brands in the photos endorse this project.
- No company logos, trademarks, or identifiable brand assets are used. Company
  monograms in the UI are generated from initials, not real brand logos.
- **All company photography is representative stock imagery.** It is not
  verified photography of the companies listed in the demo data. The
  Companies directory, company detail pages, and job detail pages carry a short
  in-product note saying so.
- No real testimonials or customer portraits are used. The product has no
  fabricated reviews.
- Candidate and recruiter dashboards show the signed-in user's real API data;
  no unrelated portrait is substituted for a user avatar. Initials are used
  instead.

## Replacing an asset

1. Add the new file under the matching `public/images/` folder.
2. Update the path and alt text in `src/lib/imagery.ts` (or the page that
   imports it directly).
3. Record the new source, photographer, and license in this file.
