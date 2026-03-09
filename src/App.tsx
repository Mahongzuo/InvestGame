import { useEffect, useRef, memo } from 'react';
import useGameStore from './store/gameStore';
import { formatGameDate, getGameDate, TOTAL_GAME_SECONDS } from './utils/time';
import type { Asset } from './types';
import useLongPress from './hooks/useLongPress';

function App() {
  const { time, balance, netWorth, assets, isPlaying, startGame, tick, currentNews, gameResult, tradeSizePercent, setTradeSizePercent } = useGameStore();
  const requestRef = useRef<number>(0);

  useEffect(() => {
    startGame();
  }, []);

  useEffect(() => {
    let lastTime = performance.now();
    const loop = (now: number) => {
      const delta = now - lastTime;
      if (delta >= 100) { // 100ms update
        tick();
        lastTime = now;
      }
      requestRef.current = requestAnimationFrame(loop);
    };
    if (isPlaying) {
      requestRef.current = requestAnimationFrame(loop);
    }
    return () => cancelAnimationFrame(requestRef.current!);
  }, [isPlaying, tick]);

  const progress = (time / TOTAL_GAME_SECONDS) * 100;
  const currentDate = getGameDate(time / TOTAL_GAME_SECONDS);
  const showDate = formatGameDate(currentDate);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-mono flex flex-col relative overflow-x-hidden md:overflow-hidden select-none">
      {/* Game Over Modal */}
      {gameResult && (
        <div className="absolute inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-slate-900 border-2 border-amber-500 p-8 rounded-xl max-w-md w-full text-center shadow-2xl animate-in fade-in zoom-in duration-300">
            <h2 className="text-3xl font-bold text-white mb-2">游戏结束</h2>
            <div className="text-6xl mb-4">
              {netWorth > 5000000 ? '🐺' : netWorth > 2000000 ? '🚀' : '🥬'}
            </div>
            <h3 className="text-2xl text-amber-500 mb-6 font-bold">{gameResult}</h3>

            <div className="text-slate-400 mb-2">最终净资产</div>
            <div className={`text-4xl font-mono mb-8 ${netWorth >= 1000000 ? 'text-red-500' : 'text-green-500'}`}>
              ${netWorth.toLocaleString(undefined, { maximumFractionDigits: 0 })}
            </div>

            <button
              onClick={() => window.location.reload()}
              className="w-full py-4 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-lg text-xl transition-colors"
            >
              再玩一次
            </button>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="border-b border-slate-800 p-4 bg-slate-900 sticky top-0 z-30 shadow-xl">
        <div className="flex flex-col md:flex-row justify-between items-center mb-4 gap-2 md:gap-0">
          <div className="flex flex-col text-center md:text-left">
            <h1 className="text-lg md:text-xl font-bold text-amber-500 uppercase tracking-widest">财富浪潮 2020-2026</h1>
            <div className="text-xs text-slate-500">Wealth Wave Simulator</div>
          </div>
          <div className="text-center md:text-right">
            <div className="text-xl md:text-2xl font-bold font-mono text-amber-50">{showDate}</div>
            <div className="text-xs text-slate-400">第 {Math.floor(time / TOTAL_GAME_SECONDS * 2557)} / 2557 天</div>
          </div>
        </div>

        {/* Stats Row */}
        <div className="flex flex-col md:flex-row gap-4 mb-4">
          <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 bg-slate-800 p-3 rounded-lg border border-slate-700">
            <StatBox label="现金余额" value={balance} />
            <StatBox label="总净资产" value={netWorth} highlight />
            <StatBox label="剩余时间" value={Math.floor(600 - time)} suffix="秒" className="col-span-1" />
          </div>

          {/* Trade Size Selector */}
          <div className="bg-slate-800 p-3 rounded-lg border border-slate-700 flex flex-col justify-center min-w-[200px]">
            <span className="text-xs text-slate-400 mb-2 block text-center md:text-left">单笔交易仓位</span>
            <div className="flex gap-2">
              {[0.1, 0.5, 1.0].map((size) => (
                <button
                  key={size}
                  onClick={() => setTradeSizePercent(size)}
                  className={`flex-1 py-1 rounded text-sm font-bold transition-colors ${tradeSizePercent === size
                    ? 'bg-amber-600 text-white shadow-lg shadow-amber-900/50'
                    : 'bg-slate-700 text-slate-400 hover:bg-slate-600'
                    }`}
                >
                  {size === 1 ? '全仓' : `${size * 100}%`}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
          <div className="h-full bg-amber-500 transition-all duration-300 ease-linear shadow-[0_0_10px_rgba(245,158,11,0.5)]" style={{ width: `${progress}%` }} />
        </div>
      </header>

      {/* Main Content - Responsive: Stack vertical on mobile, Horizontal on desktop */}
      <main className="flex-1 overflow-x-hidden overflow-y-auto md:overflow-x-auto md:overflow-y-hidden p-4 w-full scrollbar-hide pb-16">
        <div className="flex flex-col md:flex-row gap-4 h-auto md:h-full md:min-w-max pb-4">
          <CategorySection currentDate={currentDate} title="AI 核心资产" assets={Object.values(assets).filter(a => a.category === 'AI_Core')} />
          <CategorySection currentDate={currentDate} title="中国科技项目" assets={Object.values(assets).filter(a => a.category === 'China_Project')} />
          <CategorySection currentDate={currentDate} title="自由市场 & 风险" assets={Object.values(assets).filter(a => a.category === 'Free_Market')} />
        </div>
      </main>

      {/* Ticker Footer */}
      <footer className="h-10 bg-black border-t border-slate-800 flex items-center overflow-hidden whitespace-nowrap fixed bottom-0 w-full z-20">
        <div className="animate-ticker inline-block pl-full text-lg font-mono font-bold">
          <span className="mx-4 text-amber-500">{currentNews}</span>
          <span className="mx-4 text-slate-600">|</span>
          <span className="mx-4 text-green-500">BTC ${assets['BTC']?.price.toLocaleString(undefined, { maximumFractionDigits: 0 }) || '0'}</span>
          <span className="mx-4 text-red-500">NVDA ${assets['NVDA']?.price.toFixed(2) || '0'}</span>
          <span className="mx-4 text-slate-600">|</span>
          <span className="mx-4 text-amber-500">{currentNews}</span>
        </div>
      </footer>
    </div>
  );
}

function StatBox({ label, value, highlight, suffix = '', className = '' }: { label: string, value: number, highlight?: boolean, suffix?: string, className?: string }) {
  return (
    <div className={`flex flex-row justify-between items-center md:flex-col md:items-start ${className}`}>
      <span className="text-xs text-slate-400 mb-0 md:mb-1">{label}</span>
      <span className={`text-lg md:text-xl font-bold font-mono text-right md:text-left ${highlight ? 'text-amber-400' : 'text-white'}`}>
        ${value.toLocaleString(undefined, { maximumFractionDigits: 0 })}{suffix}
      </span>
    </div>
  );
}

function CategorySection({ title, assets, currentDate }: { title: string, assets: Asset[], currentDate: Date }) {
  if (assets.length === 0) return null;
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-lg overflow-hidden w-full md:w-[380px] flex flex-col h-auto md:h-full shrink-0 shadow-lg">
      <div className="bg-slate-800 px-4 py-3 text-sm font-bold text-slate-300 border-b border-slate-700 uppercase tracking-wider flex items-center justify-between">
        <span>{title}</span>
        <span className="text-xs bg-slate-700 px-2 py-0.5 rounded text-slate-400">{assets.length}</span>
      </div>
      <div className="divide-y divide-slate-800 overflow-y-auto flex-1 custom-scrollbar max-h-[400px] md:max-h-none">
        {assets.map(asset => (
          <AssetRow key={asset.id} asset={asset} currentDate={currentDate} />
        ))}
        {/* Spacer for bottom scrolling - reduced on mobile */}
        <div className="h-8 md:h-20"></div>
      </div>
    </div>
  )
}

const AssetRow = memo(({ asset, currentDate }: { asset: Asset, currentDate: Date }) => {
  const { buy, sell, balance, portfolio, tradeSizePercent } = useGameStore();
  const holding = portfolio[asset.id]?.quantity || 0;

  const isLocked = new Date(asset.appearDate) > currentDate;

  // Determine color based on price change from history
  const prevPrice = asset.history[asset.history.length - 2]?.price || asset.price;
  const isUp = asset.price >= prevPrice;

  // Chinese Style: Red Up, Green Down
  const priceColor = isUp ? 'text-red-500' : 'text-green-500';

  const handleBuy = () => {
    if (isLocked) return;
    const amount = Math.max(10, balance * tradeSizePercent);
    if (balance >= 10) buy(asset.id, amount); // Allow partial fill if last bit? engine handles check
  };

  const handleSell = () => {
    if (isLocked) return;
    const holdingValue = holding * asset.price;
    const amount = Math.max(1, holdingValue * tradeSizePercent);
    if (holdingValue > 0) sell(asset.id, amount);
  };

  const buyBind = useLongPress(handleBuy, 100);
  const sellBind = useLongPress(handleSell, 100);

  if (isLocked) {
    return (
      <div className="flex items-center justify-between p-3 bg-slate-900/50 opacity-40 cursor-not-allowed select-none grayscale">
        <div className="flex flex-col min-w-[100px]">
          <span className="font-bold text-sm text-slate-500">{asset.id}</span>
        </div>
        <div className="flex-1 px-4 text-center text-xs text-slate-500 font-mono border-l border-r border-slate-800 mx-2">
          {asset.appearDate}<br />上市锁定
        </div>
        <div className="flex gap-2">
          <div className="w-10 h-8 rounded bg-slate-800"></div>
          <div className="w-10 h-8 rounded bg-slate-800"></div>
        </div>
      </div>
    )
  }

  return (
    <div className={`flex items-center justify-between p-3 hover:bg-slate-800 transition-colors border-b border-slate-800/50 ${holding > 0 ? 'bg-amber-900/10' : ''}`}>
      <div className="flex flex-col min-w-[100px]">
        <span className="font-bold text-sm text-slate-200">{asset.id}</span>
        <span className="text-xs text-slate-500 truncate max-w-[120px]">{asset.name}</span>
      </div>

      <div className="flex-1 px-2 text-right">
        <div className={`font-mono font-bold text-base ${priceColor}`}>
          ${asset.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </div>
        {holding > 0 && (
          <div className="text-[10px] text-amber-500 font-mono mt-0.5">
            {holding.toFixed(2)} / ${(holding * asset.price).toLocaleString(undefined, { maximumFractionDigits: 0 })}
          </div>
        )}
      </div>

      <div className="flex gap-1.5 ml-3 select-none">
        <button
          {...sellBind}
          disabled={holding <= 0}
          className="w-10 h-9 flex items-center justify-center rounded bg-slate-700 hover:bg-green-900 text-green-500 font-bold border border-slate-600 disabled:opacity-30 disabled:cursor-not-allowed active:scale-95 transition-all text-xl shadow-lg active:shadow-none"
        >
          -
        </button>
        <button
          {...buyBind}
          disabled={balance < 10}
          className="w-10 h-9 flex items-center justify-center rounded bg-slate-700 hover:bg-red-900 text-red-500 font-bold border border-slate-600 disabled:opacity-30 disabled:cursor-not-allowed active:scale-95 transition-all text-xl shadow-lg active:shadow-none"
        >
          +
        </button>
      </div>
    </div>
  );
}, (prev, next) => {
  // Custom compare slightly complex with locking logic, but essential properties are:
  // price, holding, balance (for disable), isLocked (from currentDate)
  // Simplify: just re-render if seconds change? No, too frequent.
  // The previous compare was: prev.asset.price === next.asset.price
  // Now we also depend on currentDate for locking.
  // Let's just remove memo or make it safe. Locking only changes once per asset.
  return prev.asset.price === next.asset.price
    && prev.asset.history === next.asset.history
    && prev.currentDate.getTime() === next.currentDate.getTime();
});
// Note: shallow comparison might be tricky with zustand updates, but asset object reference changes on update in store.

export default App;
