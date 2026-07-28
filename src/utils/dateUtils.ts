export function getMonday(d: Date): Date {
  const date = new Date(d);
  const day = date.getDay();
  // day: 0 (Sun), 1 (Mon), 2 (Tue), ..., 6 (Sat)
  const diff = date.getDate() - day + (day === 0 ? -6 : 1);
  const monday = new Date(date.setDate(diff));
  monday.setHours(0, 0, 0, 0);
  return monday;
}

export function formatDateIso(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getDaysOfCurrentWeek(mondayDate: Date): { dateIso: string; dayName: string; readableDate: string }[] {
  const days = [];
  const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  for (let i = 0; i < 7; i++) {
    const current = new Date(mondayDate);
    current.setDate(mondayDate.getDate() + i);
    const dateIso = formatDateIso(current);
    const readableDate = current.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    days.push({
      dateIso,
      dayName: dayNames[i],
      readableDate,
    });
  }
  return days;
}

export function getTodayIso(): string {
  return formatDateIso(new Date());
}

export function formatWeekRangeReadable(mondayIso: string): string {
  const monday = new Date(mondayIso + 'T00:00:00');
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);

  const startFormatted = monday.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  const endFormatted = sunday.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  return `${startFormatted} - ${endFormatted}`;
}

export function addWeeksIso(mondayIso: string, numWeeks: number): string {
  const monday = new Date(mondayIso + 'T00:00:00');
  monday.setDate(monday.getDate() + numWeeks * 7);
  return formatDateIso(monday);
}
