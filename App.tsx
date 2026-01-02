
import React, { useState, useEffect, useMemo } from 'react';
import { 
  format, 
  addMonths, 
  subMonths, 
  startOfMonth, 
  endOfMonth, 
  eachDayOfInterval, 
  isSameMonth, 
  isToday, 
  startOfWeek, 
  endOfWeek,
  subDays,
  isSameYear
} from 'date-fns';
import { 
  ChevronLeft, 
  ChevronRight, 
  Beer, 
  CheckCircle2, 
  BarChart3, 
  LayoutGrid, 
  CalendarDays, 
  Zap, 
  Award,
  DollarSign, 
  Heart, 
  Activity, 
  Brain, 
  Moon, 
  Droplets
} from 'lucide-react';
import { AreaChart, Area, ResponsiveContainer } from 'recharts';
import { ViewMode, LogStatus, DayLog } from './types';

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
      
      if (!current || current.status === LogStatus.UNLOGGED) {
        newStatus = LogStatus.SOBER;
      } else if (current.status === LogStatus.SOBER) {
        newStatus = LogStatus.DRANK;
      } else {
        newStatus = LogStatus.UNLOGGED;
      }

      return {
        ...prev,
        [dateStr]: { date: dateStr, status: newStatus }
      };
    });
  };

  const handleNext = () => {
    if (viewMode === ViewMode.MONTH) setCurrentDate(addMonths(currentDate, 1));
    else if (viewMode === ViewMode.YEAR) setCurrentDate(addYears(currentDate, 1));
  };

  const handlePrev = () => {
    if (viewMode === ViewMode.MONTH) setCurrentDate(subMonths(currentDate, 1));
    else if (viewMode === ViewMode.YEAR) setCurrentDate(subYears(currentDate, 1));
  };

  const addYears = (date: Date, amount: number) => {
    const d = new Date(date);
    d.setFullYear(d.getFullYear() + amount);
    return d;
  };

  const subYears = (date: Date, amount: number) => {
    const d = new Date(date);
    d.setFullYear(d.getFullYear() - amount);
    return d;
  };

  const statsCalculations = useMemo(() => {
    const logArray = Object.values(logs) as DayLog[];
    const soberDays = logArray.filter(l => l.status === LogStatus.SOBER).length;
    
    let currentStreak = 0;
    let maxStreak = 0;
    let tempStreak = 0;
    
    let checkDate = new Date();
    while (true) {
      const dStr = format(checkDate, 'yyyy-MM-dd');
      if (logs[dStr]?.status === LogStatus.SOBER) {
        currentStreak++;
        checkDate = subDays(checkDate, 1);
      } else {
        break;
      }
    }

    const chronoDates = Object.keys(logs).sort((a, b) => a.localeCompare(b));
    chronoDates.forEach(d => {
      if (logs[d].status === LogStatus.SOBER) {
        tempStreak++;
        maxStreak = Math.max(maxStreak, tempStreak);
      } else if (logs[d].status === LogStatus.DRANK) {
        tempStreak = 0;
      }
    });

    const moneySaved = soberDays * 12; 
    const caloriesSaved = soberDays * 380; 

    const liverRecovery = Math.min(100, (currentStreak / 30) * 100); 
    const sleepQuality = Math.min(100, 40 + (currentStreak * 2)); 
    const mentalClarity = Math.min(100, 30 + (currentStreak * 2.5));

    return { 
      soberDays, 
      currentStreak, 
      maxStreak, 
      moneySaved, 
      caloriesSaved,
      liverRecovery,
      sleepQuality,
      mentalClarity
    };
  }, [logs]);

  const chartData = useMemo(() => {
    const days = [];
    for (let i = 14; i >= 0; i--) {
      const d = subDays(new Date(), i);
      const dateStr = format(d, 'yyyy-MM-dd');
      const log = logs[dateStr];
      days.push({
        name: format(d, 'dd/MM'),
        val: log?.status === LogStatus.SOBER ? 1 : (log?.status === LogStatus.DRANK ? -0.5 : 0)
      });
    }
    return days;
  }, [logs]);

  const NavButtons = () => (
    <>
      <button 
        onClick={() => setViewMode(ViewMode.MONTH)}
        className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all ${viewMode === ViewMode.MONTH ? 'bg-[#32D74B]/20 text-[#32D74B]' : 'hover:bg-[#2C2C2E] text-[#8E8E93]'}`}
      >
        <CalendarDays className="w-5 h-5" />
        <span className="font-medium">Calendar</span>
      </button>
      <button 
        onClick={() => setViewMode(ViewMode.YEAR)}
        className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all ${viewMode === ViewMode.YEAR ? 'bg-[#32D74B]/20 text-[#32D74B]' : 'hover:bg-[#2C2C2E] text-[#8E8E93]'}`}
      >
        <LayoutGrid className="w-5 h-5" />
        <span className="font-medium">Yearly Grid</span>
      </button>
      <button 
        onClick={() => setViewMode(ViewMode.STATS)}
        className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all ${viewMode === ViewMode.STATS ? 'bg-[#32D74B]/20 text-[#32D74B]' : 'hover:bg-[#2C2C2E] text-[#8E8E93]'}`}
      >
        <BarChart3 className="w-5 h-5" />
        <span className="font-medium">Dashboard</span>
      </button>
    </>
  );

  return (
    <div className="min-h-screen bg-black text-white flex flex-col md:flex-row h-screen overflow-hidden">
      {/* Sidebar - Visible only on Desktop */}
      <aside className="hidden md:flex w-64 bg-[#1C1C1E] border-r border-[#2C2C2E] p-6 flex-col space-y-8 h-full shrink-0">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-[#32D74B] rounded-lg shadow-lg shadow-green-500/20">
            <Zap className="w-5 h-5 text-black" />
          </div>
          <h1 className="text-xl font-bold tracking-tighter">SOBER<span className="text-[#32D74B]">TRACK</span></h1>
        </div>
        <nav className="flex flex-col space-y-1">
          <NavButtons />
        </nav>
        <div className="mt-auto bg-[#2C2C2E] rounded-3xl p-5 border border-[#3A3A3C] shadow-inner">
          <p className="text-[10px] text-[#8E8E93] uppercase font-bold tracking-widest mb-1">STREAK</p>
          <div className="flex items-baseline space-x-2">
            <p className="text-4xl font-bold text-white">{statsCalculations.currentStreak}</p>
            <p className="text-sm font-medium text-[#32D74B]">DAYS</p>
          </div>
        </div>
      </aside>

      {/* Main Container */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        {/* Mobile Header - Compact */}
        <header className="md:hidden flex items-center justify-center p-4 bg-black border-b border-[#1C1C1E] z-40">
          <h1 className="text-lg font-bold tracking-tighter">SOBER<span className="text-[#32D74B]">TRACK</span></h1>
        </header>

        <main className="flex-1 overflow-y-auto bg-black p-4 md:p-10 pb-28 md:pb-10">
          <div className="max-w-6xl mx-auto">
            {viewMode === ViewMode.STATS ? (
              <StatsPage stats={statsCalculations} chartData={chartData} />
            ) : (
              <div className="space-y-6">
                <section className="flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="hidden sm:block">
                    <p className="text-xs text-[#8E8E93] font-bold uppercase tracking-widest">
                      {viewMode === ViewMode.MONTH ? 'Monthly Progress' : 'Yearly Overview'}
                    </p>
                  </div>
                  <div className="flex items-center bg-[#1C1C1E] p-1 rounded-2xl border border-[#2C2C2E] shadow-xl w-full sm:w-auto overflow-hidden">
                    <button onClick={handlePrev} className="p-2.5 hover:bg-[#2C2C2E] rounded-xl text-[#8E8E93] transition-colors shrink-0">
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    
                    <div className="flex-1 px-4 md:px-8 flex flex-col items-center justify-center min-w-[140px] md:min-w-[200px]">
                      <span className="text-lg md:text-xl font-black tracking-tight text-white whitespace-nowrap">
                        {format(currentDate, viewMode === ViewMode.YEAR ? 'yyyy' : 'MMMM yyyy')}
                      </span>
                    </div>

                    <button onClick={handleNext} className="p-2.5 hover:bg-[#2C2C2E] rounded-xl text-[#8E8E93] transition-colors shrink-0">
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </div>
                </section>

                {viewMode === ViewMode.MONTH ? (
                  <MonthView 
                    currentDate={currentDate} 
                    logs={logs} 
                    toggleDayStatus={toggleDayStatus} 
                    currentStreak={statsCalculations.currentStreak}
                  />
                ) : (
                  <div className="bg-[#1C1C1E] rounded-[2.5rem] p-4 md:p-10 border border-[#2C2C2E] shadow-2xl">
                    <YearView currentDate={currentDate} logs={logs} />
                  </div>
                )}
              </div>
            )}
          </div>
        </main>

        {/* Mobile Bottom Navigation */}
        <nav className="md:hidden fixed bottom-6 left-6 right-6 bg-[#1C1C1E]/90 backdrop-blur-xl border border-[#3A3A3C] rounded-[2rem] px-8 py-3 flex justify-around items-center z-40 shadow-2xl">
          <button onClick={() => setViewMode(ViewMode.MONTH)} className={`flex flex-col items-center transition-colors ${viewMode === ViewMode.MONTH ? 'text-[#32D74B]' : 'text-[#8E8E93]'}`}>
            <CalendarDays className="w-6 h-6" />
            <span className="text-[10px] font-bold mt-1">LOG</span>
          </button>
          <button onClick={() => setViewMode(ViewMode.YEAR)} className={`flex flex-col items-center transition-colors ${viewMode === ViewMode.YEAR ? 'text-[#32D74B]' : 'text-[#8E8E93]'}`}>
            <LayoutGrid className="w-6 h-6" />
            <span className="text-[10px] font-bold mt-1">YEAR</span>
          </button>
          <button onClick={() => setViewMode(ViewMode.STATS)} className={`flex flex-col items-center transition-colors ${viewMode === ViewMode.STATS ? 'text-[#32D74B]' : 'text-[#8E8E93]'}`}>
            <BarChart3 className="w-6 h-6" />
            <span className="text-[10px] font-bold mt-1">STATS</span>
          </button>
        </nav>
      </div>
    </div>
  );
};

// --- Sub-components ---

const MonthView: React.FC<{ currentDate: Date; logs: Record<string, DayLog>; toggleDayStatus: (s: string) => void; currentStreak: number }> = ({ currentDate, logs, toggleDayStatus, currentStreak }) => {
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const calendarStart = startOfWeek(monthStart, { weekStartsOn: 1 });
  const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });
  const days = eachDayOfInterval({ start: calendarStart, end: calendarEnd });
  const weekDays = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

  // Monthly stats calculations
  const monthlySoberCount = useMemo(() => {
    return eachDayOfInterval({ start: monthStart, end: monthEnd }).filter(day => {
      const dStr = format(day, 'yyyy-MM-dd');
      return logs[dStr]?.status === LogStatus.SOBER;
    }).length;
  }, [logs, monthStart, monthEnd]);

  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd }).length;

  return (
    <div className="space-y-6">
      <div className="bg-[#1C1C1E] rounded-[2.5rem] p-4 md:p-10 border border-[#2C2C2E] shadow-2xl">
        <div className="grid grid-cols-7 mb-6">
          {weekDays.map((d, i) => (
            <div key={i} className="text-center text-[10px] font-black text-[#48484A] uppercase tracking-tighter">{d}</div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-3 md:gap-5">
          {days.map(day => {
            const dateStr = format(day, 'yyyy-MM-dd');
            const log = logs[dateStr];
            const isCurrentMonth = isSameMonth(day, monthStart);
            const active = isToday(day);
            
            return (
              <button 
                key={dateStr}
                onClick={() => toggleDayStatus(dateStr)}
                className={`
                  aspect-square rounded-2xl md:rounded-3xl border-2 flex flex-col items-center justify-center transition-all duration-300 transform active:scale-90
                  ${!isCurrentMonth ? 'opacity-5 cursor-default' : 'opacity-100'}
                  ${log?.status === LogStatus.SOBER ? 'bg-[#32D74B] border-transparent text-black shadow-lg shadow-green-500/20' : 
                    log?.status === LogStatus.DRANK ? 'bg-[#FF453A] border-transparent text-black shadow-lg shadow-red-500/20' : 
                    'bg-[#2C2C2E] border-transparent text-[#8E8E93] hover:bg-[#3A3A3C]'}
                  ${active && !log?.status ? 'border-white' : ''}
                `}
                disabled={!isCurrentMonth}
              >
                <span className="text-xs md:text-sm font-black">{format(day, 'd')}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Month-specific Widgets */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-[#1C1C1E] rounded-3xl p-6 border border-[#2C2C2E] flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-[10px] text-[#8E8E93] font-bold uppercase tracking-widest">Current Streak</p>
            <p className="text-3xl font-black">{currentStreak} <span className="text-xs font-bold text-[#32D74B]">DAYS</span></p>
          </div>
          <div className="p-3 bg-[#32D74B]/10 rounded-2xl border border-[#32D74B]/20">
            <Zap className="w-6 h-6 text-[#32D74B]" />
          </div>
        </div>

        <div className="bg-[#1C1C1E] rounded-3xl p-6 border border-[#2C2C2E] flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-[10px] text-[#8E8E93] font-bold uppercase tracking-widest">Monthly Sobriety</p>
            <p className="text-3xl font-black">{monthlySoberCount} <span className="text-xs font-bold text-[#8E8E93]">/ {daysInMonth} DAYS</span></p>
          </div>
          <div className="p-3 bg-[#FF2D55]/10 rounded-2xl border border-[#FF2D55]/20">
            <Heart className="w-6 h-6 text-[#FF2D55]" />
          </div>
        </div>
      </div>
    </div>
  );
};

const YearView: React.FC<{ currentDate: Date; logs: Record<string, DayLog> }> = ({ currentDate, logs }) => {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-8">
      {Array.from({ length: 12 }).map((_, i) => {
        const monthDate = new Date(currentDate.getFullYear(), i, 1);
        const monthStart = startOfMonth(monthDate);
        const monthEnd = endOfMonth(monthDate);
        const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

        return (
          <div key={i} className="bg-[#2C2C2E] rounded-[2rem] p-4 border border-[#3A3A3C] hover:border-[#48484A] transition-colors">
            <h4 className="text-[11px] font-black text-center mb-4 text-[#8E8E93] uppercase tracking-widest">{format(monthDate, 'MMMM')}</h4>
            <div className="grid grid-cols-7 gap-1 md:gap-1.5">
              {days.map(day => {
                const dateStr = format(day, 'yyyy-MM-dd');
                const log = logs[dateStr];
                return (
                  <div 
                    key={dateStr}
                    className={`
                      aspect-square rounded-[3px] w-full
                      ${log?.status === LogStatus.SOBER ? 'bg-[#32D74B]' : 
                        log?.status === LogStatus.DRANK ? 'bg-[#FF453A]' : 
                        'bg-[#48484A]/30'}
                    `}
                  />
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
};

const StatsPage: React.FC<{ stats: any; chartData: any }> = ({ stats, chartData }) => {
  return (
    <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-700">
      <div>
        <h2 className="text-4xl font-bold tracking-tighter">DASHBOARD</h2>
        <p className="text-[#8E8E93] font-medium">Real-time recovery analysis</p>
      </div>
      
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Current Streak" value={stats.currentStreak} unit="Days" icon={<Zap className="w-4 h-4 text-[#32D74B]" />} color="#32D74B" />
        <StatCard label="Best Streak" value={stats.maxStreak} unit="Days" icon={<Award className="w-4 h-4 text-[#FFD60A]" />} color="#FFD60A" />
        <StatCard label="Total Saved" value={`$${stats.moneySaved}`} unit="USD" icon={<DollarSign className="w-4 h-4 text-[#32D74B]" />} color="#32D74B" />
        <StatCard label="Sober Total" value={stats.soberDays} unit="Days" icon={<Heart className="w-4 h-4 text-[#FF2D55]" />} color="#FF2D55" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-[#1C1C1E] rounded-[2.5rem] p-8 border border-[#2C2C2E] space-y-8 shadow-2xl">
          <h3 className="text-lg font-bold flex items-center space-x-3">
            <Activity className="w-5 h-5 text-[#32D74B]" />
            <span>Health Recovery Indicators</span>
          </h3>
          <div className="space-y-8">
            <ProgressBar label="Liver Regeneration" value={stats.liverRecovery} icon={<Droplets className="w-4 h-4" />} color="#32D74B" />
            <ProgressBar label="Sleep Quality Index" value={stats.sleepQuality} icon={<Moon className="w-4 h-4" />} color="#0A84FF" />
            <ProgressBar label="Mental Clarity Index" value={stats.mentalClarity} icon={<Brain className="w-4 h-4" />} color="#BF5AF2" />
          </div>
        </div>

        <div className="bg-[#1C1C1E] rounded-[2.5rem] p-8 border border-[#2C2C2E] shadow-2xl flex flex-col justify-center space-y-6">
           <div>
              <p className="text-[10px] text-[#8E8E93] uppercase font-bold tracking-widest mb-1">CALORIES AVOIDED</p>
              <p className="text-4xl font-black text-white">{stats.caloriesSaved.toLocaleString()}</p>
              <p className="text-xs text-[#8E8E93] font-medium">kcal total</p>
           </div>
           <div className="pt-6 border-t border-[#2C2C2E]">
              <p className="text-[10px] text-[#8E8E93] uppercase font-bold tracking-widest mb-4">LAST 14 DAYS TREND</p>
              <div className="h-24">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <Area type="monotone" dataKey="val" stroke="#32D74B" fill="#32D74B" fillOpacity={0.1} strokeWidth={4} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

const StatCard: React.FC<{ label: string; value: number | string; unit: string; icon: React.ReactNode; color: string }> = ({ label, value, unit, icon, color }) => (
  <div className="bg-[#1C1C1E] rounded-[2rem] p-6 border border-[#2C2C2E] shadow-sm hover:border-[#3A3A3C] transition-colors">
    <div className="flex items-center justify-between mb-4">
      <span className="text-[10px] text-[#8E8E93] uppercase font-bold tracking-widest">{label}</span>
      <div className="p-1.5 rounded-lg bg-[#2C2C2E] border border-[#3A3A3C]">{icon}</div>
    </div>
    <div className="flex items-baseline space-x-1">
      <span className="text-3xl font-black text-white">{value}</span>
      <span className="text-[10px] text-[#8E8E93] font-bold">{unit}</span>
    </div>
  </div>
);

const ProgressBar: React.FC<{ label: string; value: number; icon: React.ReactNode; color: string }> = ({ label, value, icon, color }) => (
  <div className="space-y-3">
    <div className="flex items-center justify-between text-xs font-bold uppercase tracking-tight">
      <div className="flex items-center space-x-2 text-[#8E8E93]">
        {icon}
        <span>{label}</span>
      </div>
      <span style={{ color }}>{Math.round(value)}%</span>
    </div>
    <div className="h-3 bg-[#2C2C2E] rounded-full overflow-hidden border border-[#3A3A3C]">
      <div 
        className="h-full rounded-full transition-all duration-1000 ease-out"
        style={{ width: `${value}%`, backgroundColor: color, boxShadow: `0 0 15px ${color}40` }}
      />
    </div>
  </div>
);

export default App;
