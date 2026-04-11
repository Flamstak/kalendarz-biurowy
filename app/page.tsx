'use client';

import React, { useState } from 'react';
import { IMIENINY_RAW } from './imieniny-data';
import { getSwietaDlaRoku, SWIETA_NIETYPOWE, getNiedzieleHandloweDlaRoku, getFazaKsiezyca } from './data';

const printStyles = `
  @media print {
    @page { size: landscape; margin: 0; }
    body { 
      margin: 0; 
      -webkit-print-color-adjust: exact; 
      print-color-adjust: exact;
    }
    .no-print { display: none !important; }
    .calendar-sheet {
      width: 297mm;
      height: 210mm;
      page-break-after: always;
      break-after: page;
      transform: scale(0.95);
      transform-origin: center;
      margin: 0 auto;
    }
  }
`;

function MiniCalendar({ year, month }: { year: number; month: number }) {
  const date = new Date(year, month, 1);
  const monthName = new Intl.DateTimeFormat('pl-PL', { month: 'long' }).format(date);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay();
  const startDay = firstDay === 0 ? 6 : firstDay - 1;

  return (
    <div className="w-full px-2">
      <div className="text-center text-sm font-black uppercase tracking-widest mb-3 text-white">
        {monthName}
      </div>
      <div className="grid grid-cols-7 text-center text-[10px] gap-y-1.5">
        {['P', 'W', 'Ś', 'C', 'P', 'S', 'N'].map((d, i) => (
          <div key={i} className="text-white/80 font-bold">{d}</div>
        ))}
        {Array.from({ length: startDay }).map((_, i) => (
          <div key={`empty-${i}`} />
        ))}
        {Array.from({ length: daysInMonth }).map((_, i) => (
          <div key={i + 1} className="text-white font-bold text-xs">
            {i + 1}
          </div>
        ))}
      </div>
    </div>
  );
}

function CalendarSheet({ year, month, accentColor, selectedImage }: { year: number; month: number; accentColor: string; selectedImage: string | null }) {
  const date = new Date(year, month, 1);
  const monthName = new Intl.DateTimeFormat('pl-PL', { month: 'long' }).format(date);
  
  // POBIERANIE DYNAMICZNYCH DANYCH DLA ROKU
  const swietaDlaRoku = getSwietaDlaRoku(year);
  const niedzieleHandlowe = getNiedzieleHandloweDlaRoku(year);

  // LOGIKA DNI
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const startingDay = firstDayOfMonth === 0 ? 6 : firstDayOfMonth - 1;

  const prevMonthLastDay = new Date(year, month, 0).getDate();
  const prevMonthDays = Array.from({ length: startingDay }, (_, i) => prevMonthLastDay - startingDay + i + 1);
  const currentMonthDays = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  const totalDaysNeeded = prevMonthDays.length + currentMonthDays.length;
  const totalCells = totalDaysNeeded > 35 ? 42 : 35;
  const nextMonthDaysCount = totalCells - totalDaysNeeded;
  const nextMonthDays = Array.from({ length: nextMonthDaysCount }, (_, i) => i + 1);

  const prevMonthDate = new Date(year, month - 1, 1);
  const nextMonthDate = new Date(year, month + 1, 1);

  return (
    <div className="calendar-sheet mx-auto bg-white print:w-[297mm] print:h-[210mm] w-full max-w-[297mm] h-[210mm] flex flex-row border-[1.5px] border-slate-400 overflow-hidden shadow-2xl print:shadow-none mb-8 print:mb-0">
      
      {/* LEWY PANEL */}
      <div style={{ backgroundColor: accentColor }} className="w-[22%] flex flex-col text-white shrink-0 border-r-[1.5px] border-slate-400 transition-colors">
        <div className="h-[30%] w-full bg-black/20 overflow-hidden border-b border-white/20">
          {selectedImage ? (
            <img src={selectedImage} alt="Foto" className="w-full h-full object-cover opacity-90" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-white/10 text-6xl font-black">{year}</div>
          )}
        </div>
        
        <div className="p-6">
          <h1 className={`${monthName.length > 9 ? 'text-3xl' : monthName.length > 6 ? 'text-4xl' : 'text-5xl'} font-black uppercase tracking-wider leading-none mb-4 border-b-2 border-white/30 pb-6`}>{monthName}</h1>
          
          <div className="mt-8 flex flex-col gap-8">
            <MiniCalendar year={prevMonthDate.getFullYear()} month={prevMonthDate.getMonth()} />
            <MiniCalendar year={nextMonthDate.getFullYear()} month={nextMonthDate.getMonth()} />
          </div>
        </div>
        <div className="mt-auto p-6 text-2xl font-bold text-white/40 uppercase tracking-[0.2em] text-center">{year}</div>
      </div>

      {/* PRAWY PANEL (Siatka Dni) */}
      <div className="flex-1 flex flex-col bg-white">
        <div className="grid grid-cols-7 border-b-[1.5px] border-slate-400 shrink-0 bg-slate-100">
          {['Poniedziałek', 'Wtorek', 'Środa', 'Czwartek', 'Piątek', 'Sobota', 'Niedziela'].map((day, i) => (
            <div key={day} className={`text-center py-3 text-xs font-black uppercase tracking-widest ${i > 4 ? 'text-red-600' : 'text-slate-800'}`}>
              {day}
            </div>
          ))}
        </div>

        <div className={`grid grid-cols-7 ${totalCells === 42 ? 'grid-rows-6' : 'grid-rows-5'} flex-1 min-h-0 divide-x divide-slate-400 divide-y divide-slate-400 border-b border-slate-400`}>
          
          {/* DNI Z POPRZEDNIEGO MIESIĄCA (Wyszarzone) */}
          {prevMonthDays.map((day) => (
            <div key={`prev-${day}`} className="p-2 bg-slate-50/50 flex flex-col opacity-40 grayscale">
              <span className="text-4xl font-bold text-slate-300">{day}</span>
            </div>
          ))}

          {/* DNI GŁÓWNEGO MIESIĄCA */}
          {currentMonthDays.map((day) => {
            const dateKey = `${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            
            const swieto = swietaDlaRoku[dateKey];
            const swietoNietypowe = SWIETA_NIETYPOWE[dateKey];
            const isHandlowa = niedzieleHandlowe.includes(`${year}-${dateKey}`);
            const fazaKsiezyca = getFazaKsiezyca(year, month, day);
            const imiona = IMIENINY_RAW[month]?.[day - 1]?.split(', ').slice(0, 2);
            const isSunday = (day + startingDay) % 7 === 0;

            return (
              <div key={day} className={`p-2 flex flex-col justify-between relative bg-white transition-all hover:bg-slate-50 ${isSunday ? 'bg-red-50/10' : ''}`}>
                <div className="flex justify-between items-start">
                  <span className={`text-6xl tracking-tighter ${isSunday || swieto ? 'font-black text-red-600' : 'font-bold text-slate-900'}`}>
                    {day}
                  </span>
                  
                  {/* Ikony w prawym górnym rogu */}
                  <div className="flex flex-col items-end gap-1">
                    {isHandlowa && (
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6 text-green-600">
                        <path d="M2.25 2.25a.75.75 0 0 0 0 1.5h1.386c.17 0 .318.114.362.278l2.558 9.592a3.752 3.752 0 0 0-2.806 3.63c0 .414.336.75.75.75h15.75a.75.75 0 0 0 0-1.5H5.378A2.25 2.25 0 0 1 7.5 15h11.218a.75.75 0 0 0 .674-.421 60.358 60.358 0 0 0 2.96-7.228.75.75 0 0 0-.525-.965A60.864 60.864 0 0 0 5.68 4.509l-.232-.867A1.875 1.875 0 0 0 3.636 2.25H2.25ZM3.75 20.25a1.5 1.5 0 1 1 3 0 1.5 1.5 0 0 1-3 0ZM16.5 20.25a1.5 1.5 0 1 1 3 0 1.5 1.5 0 0 1-3 0Z" />
                      </svg>
                    )}
                    {fazaKsiezyca && (
                      <span className="text-xl leading-none opacity-80" title="Faza księżyca">
                        {fazaKsiezyca}
                      </span>
                    )}
                  </div>
                </div>
                <div className="space-y-1">
                  {swieto && <div className="text-[10px] font-black text-red-700 leading-tight uppercase bg-red-100 p-1 border border-red-300 truncate">{swieto}</div>}
                  {swietoNietypowe && <div className="text-[10px] font-bold text-indigo-700 leading-tight uppercase bg-indigo-100 p-1 border border-indigo-200 truncate">{swietoNietypowe}</div>}
                  <div className="text-[10px] text-slate-700 leading-tight font-bold">
                    {imiona ? imiona.map((imie, i) => (
                      <div key={i} className="truncate">{imie}</div>
                    )) : '—'}
                  </div>
                </div>
              </div>
            );
          })}

          {/* DNI Z NASTĘPNEGO MIESIĄCA (Wyszarzone) */}
          {nextMonthDays.map((day) => (
            <div key={`next-${day}`} className="p-2 bg-slate-50/50 flex flex-col opacity-40 grayscale">
              <span className="text-4xl font-bold text-slate-300">{day}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function GeneratorKalendarza() {
  const [currentDate, setCurrentDate] = useState(new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [accentColor, setAccentColor] = useState('#1e293b');
  const [printMode, setPrintMode] = useState<'month' | 'year'>('month');

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const monthName = new Intl.DateTimeFormat('pl-PL', { month: 'long' }).format(currentDate);

  return (
    <div className="min-h-screen bg-zinc-200 p-4 sm:p-10 print:p-0 print:bg-white font-sans text-slate-950">
      <style>{printStyles}</style>
      
      {/* PANEL STEROWANIA */}
      <div className="max-w-[297mm] mx-auto mb-8 bg-white p-6 rounded-2xl shadow-xl border border-slate-300 print:hidden no-print">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-center text-slate-900">
          <div className="flex items-center justify-between bg-slate-100 p-2 rounded-xl border border-slate-300">
            <button onClick={() => setCurrentDate(new Date(year, month - 1, 1))} className="p-2 hover:bg-white rounded-lg transition-all font-bold text-xl text-slate-950">←</button>
            <span className="font-bold uppercase tracking-widest text-sm">{monthName} {year}</span>
            <button onClick={() => setCurrentDate(new Date(year, month + 1, 1))} className="p-2 hover:bg-white rounded-lg transition-all font-bold text-xl text-slate-950">→</button>
          </div>
          <div className="text-center">
            <label className="text-[10px] font-black uppercase text-slate-500 mb-2 block">Personalizacja</label>
            <input 
              type="file" 
              onChange={(e) => e.target.files?.[0] && setSelectedImage(URL.createObjectURL(e.target.files[0]))} 
              className="block w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-bold file:bg-slate-950 file:text-white hover:file:bg-slate-700 cursor-pointer" 
            />
          </div>
          <div className="flex items-center gap-4">
            <input type="color" value={accentColor} onChange={(e) => setAccentColor(e.target.value)} className="w-12 h-10 border rounded-lg cursor-pointer shrink-0" />
            <div className="flex flex-col gap-2 flex-1">
              <button onClick={() => { setPrintMode('month'); setTimeout(() => window.print(), 100); }} className="bg-slate-900 text-white px-4 py-2 rounded-xl font-bold hover:bg-black transition-all text-xs">DRUKUJ MIESIĄC</button>
              <button onClick={() => { setPrintMode('year'); setTimeout(() => window.print(), 100); }} className="bg-slate-700 text-white px-4 py-2 rounded-xl font-bold hover:bg-slate-800 transition-all text-xs">DRUKUJ CAŁY ROK</button>
            </div>
          </div>
        </div>
      </div>

      {/* ARKUSZ KALENDARZA */}
      <div className="flex flex-col gap-8 print:block">
        {printMode === 'month' ? (
          <CalendarSheet year={year} month={month} accentColor={accentColor} selectedImage={selectedImage} />
        ) : (
          Array.from({ length: 12 }).map((_, i) => (
            <CalendarSheet key={i} year={year} month={i} accentColor={accentColor} selectedImage={selectedImage} />
          ))
        )}
      </div>
    </div>
  );
}