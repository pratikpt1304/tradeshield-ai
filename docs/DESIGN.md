# Design: Apple-inspired glass (no Apple logos or assets)

- Font: -apple-system, BlinkMacSystemFont, "Inter", sans-serif. Tabular numbers for money.
- Light: pearl white background #F7F5F0 with soft blue, lilac and peach blurred blobs; glass rgba(255,255,255,.60); text #14161A.
- Dark: #0B0D12 with deep blue and violet blobs; glass rgba(28,32,44,.55); text #F4F5F7.
- Glass: backdrop-filter blur(24px) saturate(180%), 1px light border, soft shadow, radius 24px. Solid fallback.
- Accent #0A6CFF; amber for caution, red for breach, always with icon and words.
- Motion 150-250ms; respect reduced motion and reduced transparency.
- Touch targets 44px; text contrast at least 4.5:1 in both themes; no sideways scroll at 360px.
