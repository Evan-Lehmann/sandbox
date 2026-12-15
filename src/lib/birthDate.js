export function readBirthDate(form) {
  const [month, day, year] = ['birthMonth', 'birthDay', 'birthYear'].map((name) => form.get(name) ?? '');
  if (!/^\d{1,2}$/.test(month) || !/^\d{1,2}$/.test(day) || !/^\d{4}$/.test(year) || year === '0000') {
    return null;
  }

  const isoDate = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
  const parsed = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== isoDate) return null;
  return isoDate;
}
