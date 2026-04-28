import Panel from './Panel';
import RegexDisplay from './RegexDisplay';
import FlagsRow from './FlagsRow';
import PartsList from './PartsList';
import LiveTester from './LiveTester';
import HelpTooltip from './HelpTooltip';
import type { RegexResult } from '@/lib/types';

interface ResultPanelProps {
  result: RegexResult;
  copyLabel: string;
  onCopy: () => void;
  onShare: () => void;
}

export default function ResultPanel({ result, copyLabel, onCopy, onShare }: Readonly<ResultPanelProps>) {
  return (
    <div>
      <Panel title="Your regex" accentDotColor="#00ff9d" help={
        <HelpTooltip title="Your regex">
            <p className="text-amethyst mb-3">The AI-generated regex pattern, ready to copy and use in your code.</p>
            <p className="text-mist uppercase tracking-wider text-[10px] mb-1">What you see</p>
            <div className="flex flex-col gap-1 mb-3">
                {[
                    ['Pattern','the regex between the / / delimiters'],
                    ['Flags','modifier letters after the closing slash (g, i, m, s, u)'],
                    ['How it works','each token explained in plain English below the pattern'],
                    ['Copy button','copies /pattern/flags to clipboard'],
                    ['Share','copies a shareable URL with the result'],
                ].map(([k,v])=>(
                    <div key={k} className="flex gap-2">
                        <span className="text-neon shrink-0 w-24">{k}</span>
                        <span className="text-mist">{v}</span>
                    </div>
                ))}
            </div>
            <p className="text-mist uppercase tracking-wider text-[10px] mb-1">Part breakdown</p>
            <p className="mb-3">Each row shows one token — its raw text in colour and a plain-English description. Hover a row to highlight the token.</p>
            <p className="text-mist uppercase tracking-wider text-[10px] mb-1">Example</p>
            <div className="flex flex-col gap-1 text-[11px]">
                {[['Pattern',String.raw`^\w+@\w+\.\w{2,}$`],['Flags','gi'],['Tokens','5 tokens: anchor, class, literal, class, anchor'],].map(([k,v])=>(
                    <div key={k} className="flex gap-2"><span className="text-frost w-16 shrink-0">{k}</span><code className="text-coral">{v}</code></div>
                ))}
            </div>
        </HelpTooltip>
      }>
        <RegexDisplay
          regex={result.regex}
          flags={result.flags || ''}
          copyLabel={copyLabel}
          onCopy={onCopy}
          onShare={onShare}
        />
        <FlagsRow flags={result.flags || ''} />
        <p className="text-[11px] text-mist tracking-widest uppercase mb-2.5">
          How it works — part by part
        </p>
        <PartsList parts={result.parts} />
      </Panel>

      <LiveTester result={result} />
    </div>
  );
}
