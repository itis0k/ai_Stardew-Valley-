export function advanceTime(
  time: { day: number; hour: number; minute: number },
  deltaMinutes: number,
) {
  const totalMinutes = time.day * 24 * 60 + time.hour * 60 + time.minute + deltaMinutes;
  const dayMinutes = 24 * 60;
  const day = Math.floor(totalMinutes / dayMinutes);
  const remainder = totalMinutes % dayMinutes;
  const hour = Math.floor(remainder / 60);
  const minute = remainder % 60;
  return { day, hour, minute };
}
