'use client';

import { useRef, useState } from 'react';
// eslint-disable-next-line no-unused-vars
import { motion } from 'framer-motion';
import { Pencil } from 'lucide-react';
import { markets } from '../../data/markets';
import InfoTooltip from '@/components/Shared/InfoTooltip';

// `stacked` renders the input + output halves in a single vertical column
// (for narrow contexts like the Apply-page sidebar). Default is the
// side-by-side layout used on the homepage and /your-money-at-work.
//
// `market` (a slug from data/markets.js) pins the calculator to that market's
// payment formula and hides the market picker — used on the market pages.
// Without it, the visitor picks their market from the dropdown.
// Markets with `stateOptions` (Kansas City) also get a state toggle;
// `initialState` (e.g. 'KS') picks which one starts selected.
const usd = (n) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);
const withCommas = (digits) => (digits ? Number(digits).toLocaleString('en-US') : '');

const InteractiveCalculator = ({ stacked = false, market, initialState }) => {
    // The price is typed, so it's held as a string of digits; it can be empty
    // mid-edit, in which case the breakdown shows dashes.
    const [priceDigits, setPriceDigits] = useState('250000');
    const priceInputRef = useRef(null);
    const homePrice = Number(priceDigits);
    const hasPrice = homePrice > 0;

    // The field shows thousands separators, so re-formatting on every keystroke
    // would throw the caret to the end. Put it back after the same number of
    // digits it sat behind before the edit.
    const handlePriceChange = (e) => {
        const { value, selectionStart } = e.target;
        const digits = value.replace(/\D/g, '').replace(/^0+/, '').slice(0, 7);
        const digitsBeforeCaret = value.slice(0, selectionStart).replace(/\D/g, '').replace(/^0+/, '').length;
        setPriceDigits(digits);
        requestAnimationFrame(() => {
            const el = priceInputRef.current;
            if (!el || document.activeElement !== el) return;
            let pos = 0;
            let seen = 0;
            while (pos < el.value.length && seen < digitsBeforeCaret) {
                if (/\d/.test(el.value[pos])) seen += 1;
                pos += 1;
            }
            el.setSelectionRange(pos, pos);
        });
    };
    // No market is preselected: the picker opens on "Select Your Market" and
    // the breakdown stays blank until the visitor chooses one.
    const [selectedSlug, setSelectedSlug] = useState('');
    const marketSlug = market || selectedSlug;
    const activeMarket = markets.find((m) => m.slug === marketSlug);
    const [stateKey, setStateKey] = useState(initialState);
    const stateOptions = activeMarket?.stateOptions;
    const activeState = stateOptions && (stateOptions.find((o) => o.key === stateKey) || stateOptions[0]);
    const monthlyPaymentFormula = activeState ? activeState.monthlyPayment : activeMarket?.monthlyPayment;

    // Program math, aligned with the Pathway Program terms:
    //  • Option Consideration = 7% of the purchase price
    //  • Monthly Lease Payment = the market's formula (see PAYMENT_FORMULAS in data/markets.js)
    //  • Monthly Rental Credit = 0.1% of the original purchase price per on-time payment
    const optionConsideration = Math.round(homePrice * 0.07);   // 7%
    const canEstimate = hasPrice && Boolean(monthlyPaymentFormula);
    const estimatedMonthlyPayment = canEstimate ? Math.round(monthlyPaymentFormula(homePrice)) : 0;
    const monthlyCredit = Math.round(homePrice * 0.001);        // 0.1%

    const formattedOption = canEstimate ? usd(optionConsideration) : '---';
    const formattedPayment = canEstimate ? usd(estimatedMonthlyPayment) : '---';
    const formattedCredit = canEstimate ? `+${usd(monthlyCredit)}` : '---';

    return (
        <div className={`rounded-2xl border border-slate-100 shadow-sm overflow-hidden bg-white flex flex-col ${stacked ? '' : 'lg:flex-row'}`}>

            {/* Input Section */}
            <div className={`bg-white flex flex-col justify-center ${stacked ? 'p-6 sm:p-8' : 'p-8 lg:p-12 lg:w-1/2'}`}>
                <h3 className="text-2xl lg:text-3xl font-bold text-navy-800 mb-2 tracking-tight">Estimate Your Numbers</h3>
                <p className="text-slate-700 mb-10 text-base leading-relaxed">
                    See what your Option Consideration, monthly lease payment, and Rental Credit might look like based on the home you choose.
                </p>

                {!market && (
                    <select
                        id="calc-market"
                        aria-label="Select your market"
                        value={selectedSlug}
                        onChange={(e) => setSelectedSlug(e.target.value)}
                        className="w-full mb-8 rounded-xl border border-slate-200 bg-white px-4 py-3 text-base text-navy-800 focus:outline-none focus:ring-2 focus:ring-berry-500 focus:border-berry-500 cursor-pointer"
                    >
                        <option value="">Select Your Market</option>
                        {markets.map((m) => (
                            <option key={m.slug} value={m.slug}>{m.name}</option>
                        ))}
                    </select>
                )}

                {stateOptions && (
                    <fieldset className="mb-8">
                        <legend className="block text-xs font-bold tracking-[0.18em] uppercase text-slate-600 mb-3">
                            State
                        </legend>
                        <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
                            {stateOptions.map((o) => {
                                const selected = o.key === activeState.key;
                                return (
                                    <label
                                        key={o.key}
                                        className={`cursor-pointer rounded-lg px-4 py-2.5 text-center text-sm font-semibold transition-colors focus-within:ring-2 focus-within:ring-berry-500 ${selected ? 'bg-white text-navy-800 shadow-sm' : 'text-slate-600 hover:text-navy-800'}`}
                                    >
                                        <input
                                            type="radio"
                                            name="calc-state"
                                            value={o.key}
                                            checked={selected}
                                            onChange={() => setStateKey(o.key)}
                                            className="sr-only"
                                        />
                                        {o.label}
                                    </label>
                                );
                            })}
                        </div>
                    </fieldset>
                )}

                <label htmlFor="calc-price" className="block text-xs font-bold tracking-[0.18em] uppercase text-slate-600 mb-3">
                    Desired Home Price
                </label>

                {/* Styled like the market select above (white, bordered) so it reads
                    as a form field rather than a read-out; the pencil and hint
                    say outright that the number is meant to be changed. */}
                <div className="group relative">
                    <span aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-2xl font-medium text-slate-400">$</span>
                    <input
                        ref={priceInputRef}
                        id="calc-price"
                        type="text"
                        inputMode="numeric"
                        autoComplete="off"
                        placeholder="250,000"
                        value={withCommas(priceDigits)}
                        onChange={handlePriceChange}
                        aria-describedby="calc-price-hint"
                        className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-10 pr-12 text-2xl font-medium text-navy-800 tabular-nums shadow-sm transition-colors placeholder:text-slate-300 hover:border-slate-400 focus:outline-none focus:ring-2 focus:ring-berry-500 focus:border-berry-500 cursor-text"
                    />
                    <Pencil aria-hidden="true" className="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-berry-600" />
                </div>

                <p id="calc-price-hint" className="mt-2 text-sm text-slate-600">
                    Type a price to update your estimate.
                </p>

                <p className="mt-6 text-xs text-slate-600 leading-relaxed">
                    Calculations are estimated averages and vary based on your market, exact property taxes, insurance, HOA fees, and changing market conditions. This is not a formal quote.
                </p>
            </div>

            {/* Output Section */}
            <div className={`bg-sand-50 border-sand-200 flex flex-col justify-center ${stacked ? 'p-6 sm:p-8 border-t' : 'p-8 lg:p-12 lg:w-1/2 border-t lg:border-t-0 lg:border-l'}`}>

                <h3 className="text-xs font-bold tracking-[0.2em] uppercase text-navy-600 mb-8">Estimated Pathway Breakdown</h3>

                {/* Typing a price silently rewrites all three figures below, and
                    nothing else announces the numbers that are the actual point
                    of the tool (WCAG 4.1.3).
                    One polite region carrying the whole summary rather than three
                    separate ones, so a screen reader reads a single coherent
                    sentence per change instead of three interleaved fragments. */}
                <p className="sr-only" aria-live="polite">
                    {canEstimate
                        ? `Option Consideration ${formattedOption}. Monthly lease payment ${formattedPayment}. Monthly rental credit ${formattedCredit}.`
                        : ''}
                </p>

                <div className="space-y-6 w-full">

                    {/* Option Consideration */}
                    <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2">
                            <span className="text-slate-600 font-medium">Option Consideration</span>
                            <InfoTooltip label="What is an Option Consideration?">
                                <strong className="block mb-1.5">What is an Option Consideration?</strong>
                                Instead of a bank down payment, you pay a 7% Option Consideration to Berry Rock Homes. It locks in your right to buy the home at a set price, and 100% of it is credited toward the purchase price when you transition to ownership.
                            </InfoTooltip>
                        </div>
                        <motion.span
                            key={`opt-${optionConsideration}`}
                            initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
                            className="text-3xl font-light tracking-tight text-navy-800 tabular-nums"
                        >
                            {formattedOption}
                        </motion.span>
                    </div>

                    <div className="w-full h-px bg-sand-200" />

                    {/* Monthly Lease Payment */}
                    <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2">
                            <span className="text-slate-600 font-medium">Monthly Lease Payment</span>
                            {/* Aug 7 (00:17:53): "just say your out the door monthly payment
                                less any HOA or community fees." Berry Rock Homes pays the
                                taxes and insurance during the lease; an HOA fee, if the
                                neighborhood has one, is added on top. */}
                            <InfoTooltip label="What is the Monthly Lease Payment?">
                                This is your out-the-door monthly payment, less any HOA or community fees. A portion comes back to you each month as a Rental Credit.
                            </InfoTooltip>
                        </div>
                        <motion.span
                            key={`pay-${estimatedMonthlyPayment}`}
                            initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
                            className="text-3xl font-light tracking-tight text-navy-800 tabular-nums"
                        >
                            {formattedPayment}
                        </motion.span>
                    </div>

                    <div className="w-full h-px bg-sand-200" />

                    {/* Monthly Rental Credit */}
                    <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2">
                            <span className="text-green-700 font-semibold">Monthly Rental Credit</span>
                            <InfoTooltip label="What is the Monthly Rental Credit?" tone="green">
                                Each on-time payment earns a credit equal to 0.1% of the original purchase price. It accrues over time and lowers what you owe when you buy the home.
                            </InfoTooltip>
                        </div>
                        <motion.span
                            key={`credit-${monthlyCredit}`}
                            initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
                            className="text-lg font-bold text-green-700 bg-green-50 px-4 py-1.5 rounded-lg border border-green-100 tabular-nums"
                        >
                            {formattedCredit}
                        </motion.span>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default InteractiveCalculator;
