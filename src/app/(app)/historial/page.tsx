import { HistoryClient } from "@/components/history/history-client";
import { getHistoryData } from "@/lib/data";
import { getDictionary } from "@/lib/i18n/get-dictionary";

export default async function HistoryPage({
  searchParams
}: {
  searchParams: Promise<{ date?: string }>;
}) {
  const { date } = await searchParams;
  const { locale } = await getDictionary();
  const data = await getHistoryData(date, locale);

  return <HistoryClient date={data.date} summary={data.summary} groups={data.groups} />;
}
