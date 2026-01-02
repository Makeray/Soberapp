
import React, { useState, useEffect, useMemo } from 'react';
import { 
  format, 
  addMonths, 
  addDays,
  addYears,
  endOfMonth, 
  eachDayOfInterval, 
  isSameMonth, 
  isToday, 
  endOfWeek,
  startOfMonth
} from 'date-fns';
import { 
  ChevronLeft, 
  ChevronRight, 
  LayoutGrid, 
  CalendarDays, 
  Zap, 
  Trophy,
  Flame,
  PieChart,
  History,
  ArrowRight
} from 'lucide-react';
import { ViewMode, LogStatus, DayLog } from './types.ts';

const App: React.FC = () => {
  const [logs, setLogs] = useState<Record<string, DayLog>>(() => {
    const saved = localStorage.getItem('sober_track_logs');
    return saved ? JSON.parse(saved) : {};
  });
  const [viewMode, setViewMode] = useState<ViewMode>(ViewMode.MONTH);
  const [currentDate, setCurrentDate] = useState(new Date());

  useEffect(() => {
    localStorage.setItem('sober_track_logs', JSON.stringify(logs));
  }, [logs]);

  const toggleDayStatus = (dateStr: string) => {
    setLogs(prev => {
      const current = prev[dateStr];
      let newStatus: LogStatus;
      if (!current || current.status === LogStatus.UNLOGGED) newStatus = LogStatus.SOBER;
      else if (current.status === LogStatus.SOBER) newStatus = LogStatus.DRANK;
      else newStatus = LogStatus.UNLOGGED;
      return { ...prev, [dateStr]: { date: dateStr, status: newStatus } };
    });
  };

  const globalStats = useMemo(() => {
    const logArray = Object.values(logs) as DayLog[];
    const totalSober = logArray.filter(l => l.status === LogStatus.SOBER).length;
    const totalDrank = logArray.filter(l => l.status === LogStatus.DRANK).length;

    let currentStreak = 0;
    let checkDate = new Date();
    while (true) {
      const dStr = format(checkDate, 'yyyy-MM-dd');
      if (logs[dStr]?.status === LogStatus.SOBER) {
        currentStreak++;
        checkDate = addDays(checkDate, -1);
      } else {
        break;
      }
    }

    let maxStreak = 0;
    let tempStreak = 0;
    const chronoDates = Object.keys(logs).sort();
    chronoDates.forEach(d => {
      if (logs[d].status === LogStatus.SOBER) {
        tempStreak++;
        maxStreak = Math.max(maxStreak, tempStreak);
      } else if (logs[d].status === LogStatus.DRANK) {
        tempStreak = 0;
      }
    });

    return { totalSober, totalDrank, currentStreak, maxStreak };
  }, [logs]);

  const monthStats = useMemo(() => {
    const mStart = startOfMonth(currentDate);
    const mEnd = endOfMonth(currentDate);
    const daysInMonth = eachDayOfInterval({ start: mStart, end: mEnd });
    
    let soberInMonth = 0;
    let loggedInMonth = 0;

    daysInMonth.forEach(day => {
      const dStr = format(day, 'yyyy-MM-dd');
      const log = logs[dStr];
      if (log?.status === LogStatus.SOBER) soberInMonth++;
      if (log?.status === LogStatus.SOBER || log?.status === LogStatus.DRANK) loggedInMonth++;
    });

    const percent = loggedInMonth > 0 ? Math.round((soberInMonth / loggedInMonth) * 100) : 0;
    return { soberInMonth, percent, totalDays: daysInMonth.length };
  }, [currentDate, logs]);

  return (
    <div className="min-h-screen bg-black text-white flex flex-col md:flex-row h-screen overflow-hidden">
      {/* Sidebar Desktop - iOS Styled Rail */}
      <aside className="hidden md:flex w-24 lg:w-72 bg-[#000000] border-r border-[#1c1c1e] p-6 flex-col items-center lg:items-start space-y-12 h-screen shrink-0">
        <div className="flex items-center space-x-3 px-2 lg:px-4 animate-reveal">
          <div className="p-2.5 bg-[#32D74B] rounded-xl shadow-lg">
            <Zap className="w-6 h-6 text-black fill-current" />
          </div>
          <h1 className="hidden lg:block text-2xl font-black tracking-tighter uppercase font-m3-title italic">Sober<span className="text-[#32D74B]">Pro</span></h1>
        </div>

        <nav className="flex flex-col space-y-2 w-full">
          <SidebarLink active={viewMode === ViewMode.MONTH} onClick={() => setViewMode(ViewMode.MONTH)} icon={<CalendarDays />} label="Месяц" />
          <SidebarLink active={viewMode === ViewMode.YEAR} onClick={() => setViewMode(ViewMode.YEAR)} icon={<LayoutGrid />} label="Год" />
        </nav>

        <div className="mt-auto w-full animate-reveal" style={{ animationDelay: '0.2s' }}>
          <div className="bg-[#1c1c1e] rounded-3xl p-4 lg:p-6 relative overflow-hidden group border border-white/5">
            <div className="absolute -right-1 -top-1 opacity-10">
              <Flame className="w-16 h-16 text-[#32D74B]" />
            </div>
            <p className="hidden lg:block text-[10px] text-[#8e8e93] uppercase font-black tracking-widest mb-1">Серия</p>
            <div className="flex items-center lg:items-baseline space-x-2 justify-center lg:justify-start">
              <span className="text-3xl lg:text-5xl font-black font-m3-title tabular-nums leading-none">{globalStats.currentStreak}</span>
              <span className="hidden lg:block text-[10px] font-bold text-[#32D74B]">ДН.</span>
            </div>
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col h-full overflow-hidden bg-black">
        {/* Mobile Header */}
        <header className="md:hidden flex items-center justify-between p-6 bg-black/80 backdrop-blur-xl z-40 border-b border-[#1c1c1e]">
          <h1 className="text-xl font-black tracking-tighter uppercase font-m3-title italic">Sober<span className="text-[#32D74B]">Pro</span></h1>
        </header>

        <main className="flex-1 overflow-y-auto p-4 md:p-8 lg:p-12 pb-32 md:pb-8">
          <div className="max-w-6xl mx-auto space-y-12">
            {viewMode === ViewMode.MONTH ? (
              <CalendarTab 
                currentDate={currentDate} 
                setCurrentDate={setCurrentDate} 
                logs={logs} 
                toggleDayStatus={toggleDayStatus} 
                globalStats={globalStats}
                monthStats={monthStats}
              />
            ) : (
              <YearTab 
                currentDate={currentDate} 
                setCurrentDate={setCurrentDate} 
                logs={logs} 
              />
            )}
          </div>
        </main>

        {/* Mobile Navigation - Floating Bar */}
        <nav className="md:hidden fixed bottom-6 left-6 right-6 bg-[#1c1c1e]/90 backdrop-blur-2xl rounded-full px-8 py-3 flex justify-around items-center z-40 shadow-2xl border border-white/10">
          <MobileNavBtn active={viewMode === ViewMode.MONTH} onClick={() => setViewMode(ViewMode.MONTH)} icon={<CalendarDays />} />
          <MobileNavBtn active={viewMode === ViewMode.YEAR} onClick={() => setViewMode(ViewMode.YEAR)} icon={<LayoutGrid />} />
        </nav>
      </div>
    </div>
  );
};

/* --- COMPONENTS --- */

const CalendarTab = ({ currentDate, setCurrentDate, logs, toggleDayStatus, globalStats, monthStats }: any) => {
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const dayOfWeek = monthStart.getDay();
  const diffToMonday = (dayOfWeek + 6) % 7;
  const calendarStart = addDays(monthStart, -diffToMonday);
  const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });
  const days = eachDayOfInterval({ start: calendarStart, end: calendarEnd });

  return (
    <div className="space-y-10 animate-reveal">
      <section className="flex flex-col items-start w-full">
        {/* Интегрированная навигация со стрелками и названием на всю ширину */}
        <div className="flex items-center justify-between bg-[#1c1c1e] p-1.5 rounded-full border border-white/5 shadow-xl w-full">
          <button 
            onClick={() => setCurrentDate(addMonths(currentDate, -1))} 
            className="p-3 hover:bg-[#2c2c2e] rounded-full transition-all active:scale-90 text-white/40 hover:text-white"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          
          <h2 className="text-2xl lg:text-3xl font-black tracking-tighter font-m3-title italic uppercase text-center flex-1 truncate">
            {format(currentDate, 'LLLL')}
          </h2>
          
          <button 
            onClick={() => setCurrentDate(addMonths(currentDate, 1))} 
            className="p-3 hover:bg-[#2c2c2e] rounded-full transition-all active:scale-90 text-white/40 hover:text-white"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>
      </section>

      {/* 1. Calendar Area */}
      <div className="bg-[#1c1c1e] rounded-[32px] p-6 lg:p-10 shadow-2xl border border-white/5">
        <div className="grid grid-cols-7 gap-2 lg:gap-4">
          {['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].map(d => (
            <div key={d} className="text-center text-[10px] font-bold text-[#8e8e93] uppercase mb-4 tracking-[0.1em]">{d}</div>
          ))}
          {days.map(day => {
            const dStr = format(day, 'yyyy-MM-dd');
            const log = logs[dStr];
            const isCurr = isSameMonth(day, currentDate);
            const isTdy = isToday(day);
            return (
              <button key={dStr} onClick={() => isCurr && toggleDayStatus(dStr)} disabled={!isCurr}
                className={`aspect-square rounded-2xl lg:rounded-3xl flex items-center justify-center transition-all duration-300 transform active:scale-95
                  ${!isCurr ? 'opacity-0 pointer-events-none' : 'opacity-100'}
                  ${log?.status === LogStatus.SOBER ? 'bg-[#32D74B] text-black shadow-lg' : 
                    log?.status === LogStatus.DRANK ? 'bg-[#FF453A] text-black shadow-lg' : 
                    'bg-[#2c2c2e] text-[#8e8e93] hover:bg-[#383a38]'}
                  ${isTdy && !log?.status ? 'ring-2 ring-[#32D74B] ring-offset-2 ring-offset-black' : ''}`}
              >
                <span className="text-lg lg:text-2xl font-black font-m3-title leading-none">{format(day, 'd')}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Stats Area */}
      <div className="space-y-4">
        <h3 className="text-xs font-black uppercase tracking-widest text-[#8e8e93] ml-2">Результаты</h3>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
          <ExpressiveStatCard 
            label="Текущая" 
            value={globalStats.currentStreak} 
            sub="дней подряд" 
            icon={<Flame className="text-[#32D74B]" />}
          />
          <ExpressiveStatCard 
            label="Рекорд" 
            value={globalStats.maxStreak} 
            sub="лучшая серия" 
            icon={<Trophy className="text-[#32D74B]" />}
          />
          <ExpressiveStatCard 
            label="Месяц" 
            value={monthStats.percent} 
            sub={`% (${monthStats.soberInMonth}д)`} 
            icon={<PieChart className="text-[#32D74B]" />}
          />
          <ExpressiveStatCard 
            label="Всего" 
            value={globalStats.totalSober} 
            sub={`срывов: ${globalStats.totalDrank}`} 
            icon={<History className="text-[#32D74B]" />}
          />
        </div>
      </div>
    </div>
  );
};

const ExpressiveStatCard = ({ label, value, sub, icon }: any) => (
  <div className="bg-[#1c1c1e] p-6 rounded-3xl flex flex-col space-y-2 border border-white/5">
    <div className="flex items-center justify-between opacity-40">
      <span className="text-[10px] font-black uppercase tracking-widest">{label}</span>
      {React.cloneElement(icon, { className: 'w-4 h-4' })}
    </div>
    <div className="flex items-baseline gap-2">
      <p className="text-3xl lg:text-4xl font-black font-m3-title leading-none">{value}</p>
      <p className="text-[10px] font-bold text-[#8e8e93]">{sub}</p>
    </div>
  </div>
);

const YearTab = ({ currentDate, setCurrentDate, logs }: any) => (
  <div className="space-y-8 animate-reveal">
    {/* Навигация для года на всю ширину */}
    <div className="flex items-center justify-between bg-[#1c1c1e] p-1.5 rounded-full border border-white/5 w-full shadow-xl mb-6">
      <button 
        onClick={() => setCurrentDate(addYears(currentDate, -1))} 
        className="p-3 hover:bg-[#2c2c2e] rounded-full transition-all active:scale-90 text-white/40 hover:text-white"
      >
        <ChevronLeft className="w-6 h-6" />
      </button>
      
      <h2 className="text-3xl lg:text-4xl font-black tracking-tighter font-m3-title italic text-center flex-1">
        {currentDate.getFullYear()}
      </h2>
      
      <button 
        onClick={() => setCurrentDate(addYears(currentDate, 1))} 
        className="p-3 hover:bg-[#2c2c2e] rounded-full transition-all active:scale-90 text-white/40 hover:text-white"
      >
        <ChevronRight className="w-6 h-6" />
      </button>
    </div>

    {/* Компактная сетка: 2 колонки на мобильных, 3 на планшетах, 4 на десктопах */}
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 lg:gap-6">
      {Array.from({ length: 12 }).map((_, i) => {
        const m = new Date(currentDate.getFullYear(), i, 1);
        const days = eachDayOfInterval({ start: startOfMonth(m), end: endOfMonth(m) });
        return (
          <div key={i} className="bg-[#1c1c1e] p-4 lg:p-6 rounded-[24px] group border border-white/5">
            <h4 className="text-[11px] lg:text-sm font-black font-m3-title text-white mb-3 group-hover:text-[#32D74B] transition-colors uppercase italic truncate">{format(m, 'LLLL')}</h4>
            <div className="grid grid-cols-7 gap-1 lg:gap-1.5">
              {days.map(day => {
                const log = logs[format(day, 'yyyy-MM-dd')];
                return <div key={format(day, 'yyyy-MM-dd')} className={`aspect-square rounded-[2px] lg:rounded-[4px] transition-all duration-500 ${log?.status === LogStatus.SOBER ? 'bg-[#32D74B]' : log?.status === LogStatus.DRANK ? 'bg-[#FF453A]' : 'bg-[#2c2e2c]'}`} />;
              })}
            </div>
          </div>
        );
      })}
    </div>
  </div>
);

/* --- SIDEBAR & BUTTONS --- */

const SidebarLink = ({ active, onClick, icon, label }: any) => (
  <button onClick={onClick} className={`relative flex items-center lg:space-x-4 w-full p-3.5 lg:px-6 lg:py-4 rounded-2xl transition-all duration-300 group ${active ? 'bg-white text-black' : 'text-[#8e8e93] hover:bg-[#1c1c1e] hover:text-white'}`}>
    <span className="transition-transform duration-300">
      {React.cloneElement(icon, { className: 'w-5 h-5' })}
    </span>
    <span className="hidden lg:block font-bold text-sm tracking-tight">{label}</span>
  </button>
);

const MobileNavBtn = ({ active, onClick, icon }: any) => (
  <button onClick={onClick} className={`p-3 rounded-full transition-all duration-300 ${active ? 'text-black bg-white scale-110' : 'text-[#8e8e93]'}`}>
    {React.cloneElement(icon, { className: 'w-6 h-6' })}
  </button>
);

export default App;
