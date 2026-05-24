import { Card, SectionTitle } from "@/components/ui/primitives";

export default function SettingsPage() {
  return (
    <div className="space-y-5">
      <SectionTitle title="Настройки" subtitle="Конфигурация ролей, интеграций и демо-параметров" />
      <Card className="space-y-3 p-5 text-sm text-[#5e688e]">
        <p>Режим пилота: активен</p>
        <p>Интеграции банка: симуляция</p>
        <p>Face ID SDK: симуляция</p>
        <p>Push/мессенджеры: не подключены в MVP</p>
      </Card>
    </div>
  );
}
