export type GlossaryCategory =
  | 'Basics'
  | 'Risk & Sizing'
  | 'Orders & Execution'
  | 'Costs & Pricing'
  | 'Derivatives'
  | 'Behaviour'
  | 'Macro & Regulation';

export interface GlossaryTerm {
  term: string;
  category: GlossaryCategory;
  definition: string;
}

export const GLOSSARY_CATEGORIES: Array<'All' | GlossaryCategory> = [
  'All',
  'Basics',
  'Risk & Sizing',
  'Orders & Execution',
  'Costs & Pricing',
  'Derivatives',
  'Behaviour',
  'Macro & Regulation',
];

export const FOREX_GLOSSARY: GlossaryTerm[] = [
  // Basics (16)
  { term: 'Base Currency', category: 'Basics', definition: 'The first currency in a pair (e.g., USD in USD/INR) representing 1 unit or quote unit being priced.' },
  { term: 'Quote Currency', category: 'Basics', definition: 'The second currency in a pair (e.g., INR in USD/INR) in which the exchange rate is expressed.' },
  { term: 'Currency Pair', category: 'Basics', definition: 'Two currencies quoted together showing how much quote currency buys one quote unit of base currency.' },
  { term: 'INR Pair', category: 'Basics', definition: 'Exchange-traded Indian pairs quoted directly in rupees: USD/INR, EUR/INR, GBP/INR, and JPY/INR.' },
  { term: 'Cross-Currency Pair', category: 'Basics', definition: 'A pair that does not directly involve INR (e.g., EUR/USD, GBP/USD, USD/JPY) and settles via reference FX conversion.' },
  { term: 'Exchange Rate', category: 'Basics', definition: 'The price of one currency expressed in terms of another at a given moment.' },
  { term: 'Long Position (BUY)', category: 'Basics', definition: 'Buying a pair expecting the base currency to strengthen relative to the quote currency.' },
  { term: 'Short Position (SELL)', category: 'Basics', definition: 'Selling a pair expecting the base currency to weaken relative to the quote currency.' },
  { term: 'Lot Size', category: 'Basics', definition: 'Standardised contract quantity per lot (1,000 base units for USD/INR, EUR/INR, GBP/INR; 100,000 JPY for JPY/INR).' },
  { term: 'Quote Unit', category: 'Basics', definition: 'Number of base-currency units a quoted price represents (1 for most pairs; 100 for JPY/INR).' },
  { term: 'Tick Size', category: 'Basics', definition: 'Smallest permitted price increment for a contract (₹0.0025 for INR pairs, 0.0001 USD for EUR/USD).' },
  { term: 'Pip', category: 'Basics', definition: 'Standard unit of price movement in global FX (usually 0.0001 for major pairs, or 0.01 for JPY pairs).' },
  { term: 'Pipette', category: 'Basics', definition: 'One-tenth of a standard pip, used in five-decimal (or three-decimal JPY) FX pricing.' },
  { term: 'Liquidity', category: 'Basics', definition: 'How easily a contract can be bought or sold near the quoted price without moving the market sharply.' },
  { term: 'Volatility', category: 'Basics', definition: 'Speed and magnitude of price fluctuations over time; higher volatility widens risk and potential slippage.' },
  { term: 'Trading Session', category: 'Basics', definition: 'Official exchange hours (09:00–17:00 IST for INR pairs; 09:00–19:30 IST for cross pairs).' },

  // Risk & Sizing (18)
  { term: 'Notional Exposure', category: 'Risk & Sizing', definition: 'Full market value controlled by a position (Entry × Effective Units × FX rate to INR).' },
  { term: 'Planned Loss', category: 'Risk & Sizing', definition: 'Estimated loss at your stop-loss plus round-trip transaction costs before slippage or gaps.' },
  { term: 'Potential Reward', category: 'Risk & Sizing', definition: 'Estimated net gain at your target price after subtracting round-trip transaction costs.' },
  { term: 'Reward : Risk (R:R)', category: 'Risk & Sizing', definition: 'Ratio of net potential reward to net planned loss; measures payoff asymmetry.' },
  { term: 'Position Sizing', category: 'Risk & Sizing', definition: 'Choosing lot count based on your fixed rupee risk budget rather than available margin.' },
  { term: '1% Risk Rule', category: 'Risk & Sizing', definition: 'Educational guideline limiting planned loss on any single trade to a small fraction (0.5%–1%) of capital.' },
  { term: 'Leverage', category: 'Risk & Sizing', definition: 'Ratio of notional exposure to margin deposit; magnifies both percentage gains and losses.' },
  { term: 'Effective Leverage', category: 'Risk & Sizing', definition: 'Total open notional exposure divided by total account equity.' },
  { term: 'Initial Margin', category: 'Risk & Sizing', definition: 'Upfront good-faith deposit required to open a derivative position — NOT maximum possible loss.' },
  { term: 'Maintenance Margin', category: 'Risk & Sizing', definition: 'Minimum equity required to keep an open derivative position running without a margin call.' },
  { term: 'Margin Call', category: 'Risk & Sizing', definition: 'Demand from a clearing member/broker to add funds or cut exposure when equity drops below margin.' },
  { term: 'Drawdown', category: 'Risk & Sizing', definition: 'Peak-to-trough drop in cumulative equity or paper P&L during a losing period.' },
  { term: 'Max Drawdown', category: 'Risk & Sizing', definition: 'Largest single peak-to-trough drop recorded across a trading history.' },
  { term: 'Correlated Exposure', category: 'Risk & Sizing', definition: 'Holding multiple positions that tend to move together (e.g., long EUR/INR and long GBP/INR).' },
  { term: 'Concentration Risk', category: 'Risk & Sizing', definition: 'Excessive exposure tied to a single currency, theme, or economic event.' },
  { term: 'Daily Loss Limit', category: 'Risk & Sizing', definition: 'Self-imposed rupee cap at which you stop initiating new trades for the day.' },
  { term: 'Exposure Limit', category: 'Risk & Sizing', definition: 'Self-imposed ceiling on total open notional value across all active positions.' },
  { term: 'Risk Budget', category: 'Risk & Sizing', definition: 'Maximum rupee amount you are willing to lose on a single trade or day.' },

  // Orders & Execution (16)
  { term: 'Stop-Loss', category: 'Orders & Execution', definition: 'Exit level placed to limit planned loss if price moves against your trade; not guaranteed in gaps.' },
  { term: 'Target (Take-Profit)', category: 'Orders & Execution', definition: 'Pre-planned exit price designed to lock in a positive move.' },
  { term: 'Market Order', category: 'Orders & Execution', definition: 'Order executed immediately at the best available price; risks slippage in fast markets.' },
  { term: 'Limit Order', category: 'Orders & Execution', definition: 'Order that fills only at your specified price or better; execution is not guaranteed.' },
  { term: 'Stop-Limit Order', category: 'Orders & Execution', definition: 'Triggers a limit order when stop price hits; avoids bad fills but may remain unfilled during gaps.' },
  { term: 'Slippage', category: 'Orders & Execution', definition: 'Difference between your expected order price and the actual fill price.' },
  { term: 'Gap Risk', category: 'Orders & Execution', definition: 'Risk that price opens far past your stop-loss between sessions, widening actual loss.' },
  { term: 'Overnight Risk', category: 'Orders & Execution', definition: 'Exposure to global macro news, currency jumps, and gaps while local exchanges are closed.' },
  { term: 'Intraday Trade', category: 'Orders & Execution', definition: 'Position opened and closed within the same exchange trading session.' },
  { term: 'Swing Trade', category: 'Orders & Execution', definition: 'Position held across multiple days or weeks, exposed to overnight gap risk.' },
  { term: 'Scalping', category: 'Orders & Execution', definition: 'Very short-term trading aiming for tiny moves where spreads and costs dominate profitability.' },
  { term: 'Fill Price', category: 'Orders & Execution', definition: 'Actual executed price recorded for an order.' },
  { term: 'Partial Fill', category: 'Orders & Execution', definition: 'When only part of a multi-lot order executes at the desired price due to limited depth.' },
  { term: 'Order Book Depth', category: 'Orders & Execution', definition: 'Quantity of buy and sell orders resting at successive price levels.' },
  { term: 'Rejection / Wrong-Side Stop', category: 'Orders & Execution', definition: 'Invalid setup where a BUY stop is above entry or SELL stop is below entry.' },
  { term: 'Breakeven', category: 'Orders & Execution', definition: 'Exit level where net P&L equals zero after accounting for transaction costs.' },

  // Costs & Pricing (14)
  { term: 'Bid Price', category: 'Costs & Pricing', definition: 'Highest price buyers are currently willing to pay for a contract.' },
  { term: 'Ask (Offer) Price', category: 'Costs & Pricing', definition: 'Lowest price sellers are currently willing to accept for a contract.' },
  { term: 'Bid–Ask Spread', category: 'Costs & Pricing', definition: 'Difference between ask and bid quotes; an immediate implicit cost of entering/exiting.' },
  { term: 'Spread Widening', category: 'Costs & Pricing', definition: 'Expansion of the bid–ask gap during news releases, low liquidity, or session open/close.' },
  { term: 'Round-Trip Cost', category: 'Costs & Pricing', definition: 'Total combined cost of both entering and exiting a position (brokerage, taxes, spread, fees).' },
  { term: 'Brokerage', category: 'Costs & Pricing', definition: 'Fee charged by a registered intermediary per executed order or lot.' },
  { term: 'Exchange Turnover Fee', category: 'Costs & Pricing', definition: 'Small transaction levy charged by recognised exchanges per unit of notional turnover.' },
  { term: 'Stamp Duty', category: 'Costs & Pricing', definition: 'Statutory government levy applied on buy-side derivative transactions where applicable.' },
  { term: 'GST on Charges', category: 'Costs & Pricing', definition: 'Goods & Services Tax applied on brokerage and exchange transaction fees.' },
  { term: 'SEBI Turnover Fee', category: 'Costs & Pricing', definition: 'Small regulatory fee collected by SEBI on exchange-traded turnover.' },
  { term: 'Mark-to-Market (MTM)', category: 'Costs & Pricing', definition: 'Daily settlement process valuing open derivative positions at current closing price.' },
  { term: 'Settlement Price', category: 'Costs & Pricing', definition: 'Official reference price used by exchanges/clearing corporations to calculate MTM and expiry P&L.' },
  { term: 'FX Conversion Rate', category: 'Costs & Pricing', definition: 'Rate used to convert cross-currency P&L (USD/JPY) into Indian Rupees (INR).' },
  { term: 'Mid Price', category: 'Costs & Pricing', definition: 'Average of current bid and ask prices: (Bid + Ask) ÷ 2.' },

  // Derivatives (16)
  { term: 'Currency Futures', category: 'Derivatives', definition: 'Standardised exchange-traded contract obligating buyer/seller to transact at an agreed rate on expiry.' },
  { term: 'Currency Options', category: 'Derivatives', definition: 'Contract granting the right, not obligation, to buy (Call) or sell (Put) a currency at a strike price.' },
  { term: 'Call Option', category: 'Derivatives', definition: 'Option giving the holder the right to buy the underlying currency at the strike price.' },
  { term: 'Put Option', category: 'Derivatives', definition: 'Option giving the holder the right to sell the underlying currency at the strike price.' },
  { term: 'Strike Price', category: 'Derivatives', definition: 'Fixed price at which an option holder can exercise the right to buy or sell.' },
  { term: 'Option Premium', category: 'Derivatives', definition: 'Upfront price paid by an option buyer to purchase the contract rights.' },
  { term: 'Expiry Date', category: 'Derivatives', definition: 'Final date on which a futures or options contract stops trading and settles.' },
  { term: 'Near-Month Contract', category: 'Derivatives', definition: 'Futures contract expiring soonest; usually carries the tightest spreads and highest liquidity.' },
  { term: 'Rollover', category: 'Derivatives', definition: 'Closing an expiring contract and simultaneously opening the next month expiry.' },
  { term: 'Open Interest (OI)', category: 'Derivatives', definition: 'Total number of outstanding open derivative contracts not yet closed or settled.' },
  { term: 'Volume', category: 'Derivatives', definition: 'Total number of contracts traded during a specific session or period.' },
  { term: 'Basis', category: 'Derivatives', definition: 'Price difference between a futures contract and the underlying spot rate.' },
  { term: 'Contango / Forward Premium', category: 'Derivatives', definition: 'When futures trade above spot price due to interest rate differentials (common in USD/INR).' },
  { term: 'Spot Market', category: 'Derivatives', definition: 'Cash market where currencies are exchanged for immediate (typically T+2) settlement.' },
  { term: 'Clearing Corporation', category: 'Derivatives', definition: 'Independent entity guaranteeing settlement and managing counterparty risk on exchanges.' },
  { term: 'Cash Settlement', category: 'Derivatives', definition: 'Settling net profit or loss in INR at expiry instead of physically delivering foreign currency notes.' },

  // Behaviour (14)
  { term: 'FOMO', category: 'Behaviour', definition: 'Fear Of Missing Out — jumping into a fast move late without a written plan or stop.' },
  { term: 'Revenge Trading', category: 'Behaviour', definition: 'Placing impulsive trades immediately after a loss to win back money quickly.' },
  { term: 'Size-Up After Loss', category: 'Behaviour', definition: 'Increasing lot count right after a losing trade, dangerously accelerating drawdowns.' },
  { term: 'Overtrading', category: 'Behaviour', definition: 'Taking far more trades than planned, eroding capital through costs and fatigue.' },
  { term: 'Cooling-Off Period', category: 'Behaviour', definition: 'Mandatory pause timer between trades to let emotions reset before entering again.' },
  { term: 'Confirmation Bias', category: 'Behaviour', definition: 'Looking only for news or opinions that agree with your existing position while ignoring warnings.' },
  { term: 'Loss Aversion', category: 'Behaviour', definition: 'Psychological tendency to hold losing trades too long while cutting winning trades too early.' },
  { term: 'Anchoring', category: 'Behaviour', definition: 'Fixating on your entry price or a past high instead of current objective risk conditions.' },
  { term: 'Herd Behaviour', category: 'Behaviour', definition: 'Copying social-media tips or Telegram groups without independent risk verification.' },
  { term: 'Tilt', category: 'Behaviour', definition: 'Emotional frustration state where rules and limits are ignored in pursuit of recovery.' },
  { term: 'Plan Adherence', category: 'Behaviour', definition: 'Measure of whether you followed your pre-written entry, stop, size, and exit rules.' },
  { term: 'Risk & Behaviour Receipt', category: 'Behaviour', definition: 'TradeShield AI timestamped record capturing rationale, loss estimate, assumptions, and warnings.' },
  { term: 'Decision Quality', category: 'Behaviour', definition: 'Evaluating a trade by process and discipline rather than luck or single-trade outcome.' },
  { term: 'Paper Trading', category: 'Behaviour', definition: 'Simulated practice trading without real money to test risk management and habits safely.' },

  // Macro & Regulation (14)
  { term: 'FEMA', category: 'Macro & Regulation', definition: 'Foreign Exchange Management Act — Indian law governing all permitted forex transactions.' },
  { term: 'RBI', category: 'Macro & Regulation', definition: 'Reserve Bank of India — central bank overseeing monetary policy, INR, and forex authorisation.' },
  { term: 'SEBI', category: 'Macro & Regulation', definition: 'Securities and Exchange Board of India — regulator for recognised exchanges and intermediaries.' },
  { term: 'NISM', category: 'Macro & Regulation', definition: 'National Institute of Securities Markets — SEBI institute for investor education and certifications.' },
  { term: 'Authorised Person (AP)', category: 'Macro & Regulation', definition: 'Entity officially licensed by RBI to deal in foreign exchange under FEMA.' },
  { term: 'ETP', category: 'Macro & Regulation', definition: 'Electronic Trading Platform — must be RBI-authorised for permitted OTC forex transactions.' },
  { term: 'RBI Alert List', category: 'Macro & Regulation', definition: 'Public list of unauthorised entities; absence from it does NOT prove authorisation.' },
  { term: 'SCORES', category: 'Macro & Regulation', definition: 'SEBI Complaints Redress System for escalating disputes against registered intermediaries.' },
  { term: 'FBIL Reference Rate', category: 'Macro & Regulation', definition: 'Official daily benchmark exchange rate published by Financial Benchmarks India Pvt. Ltd.' },
  { term: 'MPC (Monetary Policy Committee)', category: 'Macro & Regulation', definition: 'RBI committee that sets India’s benchmark repo rate to balance inflation and growth.' },
  { term: 'FOMC', category: 'Macro & Regulation', definition: 'US Federal Reserve committee setting US interest rates, heavily impacting global USD moves.' },
  { term: 'CPI Inflation', category: 'Macro & Regulation', definition: 'Consumer Price Index — key inflation gauge shaping central bank interest rate expectations.' },
  { term: 'NFP (Non-Farm Payrolls)', category: 'Macro & Regulation', definition: 'Monthly US jobs report known for causing sharp short-term FX volatility and gap risk.' },
  { term: 'CFD (Contract for Difference)', category: 'Macro & Regulation', definition: 'High-leverage offshore derivative product; Indian residents must avoid unauthorised offshore CFD apps.' },
];
