import { LucideIcon } from "lucide-react";

interface StatsCardProps {
  title: string;
  value: string | number;
  description: string;
  icon: LucideIcon;
}

export default function StatsCard({
  title,
  value,
  description,
  icon: Icon,
}: StatsCardProps) {
  return (
    <div className="group border border-gray-200 bg-white p-5 transition-shadow hover:shadow-md">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-gray-500">{title}</p>
      </div>

      <div className="mt-5">
        <h2 className="text-2xl font-bold tracking-tight text-gray-900">
          {value}
        </h2>

        {/* <p className="mt-1 text-xs text-gray-500">{description}</p> */}
      </div>
    </div>
  );
}
