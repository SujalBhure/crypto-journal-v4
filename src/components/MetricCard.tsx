import { motion } from 'framer-motion';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { ArrowUpRight, ArrowDownRight, Pencil } from 'lucide-react';
import Counter from './Counter';
import { Skeleton } from './ui/skeleton';

interface MetricCardProps {
  title: string;
  value: number | string;
  isCurrency?: boolean;
  suffix?: string;
  showTrend?: boolean;
  onEdit?: () => void;
}

export const MetricCard: React.FC<MetricCardProps> = ({ title, value, isCurrency, suffix, showTrend, onEdit }) => {
  const isNumber = typeof value === 'number';
  const isPositive = isNumber && value >= 0;

  return (
    <motion.div
      whileHover={{ scale: 1.03, y: -2 }}
      transition={{ type: 'spring', stiffness: 300, damping: 15 }}
    >
      <Card className="bg-slate-800/40 backdrop-blur-sm border-slate-700/50 rounded-xl">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <div className="flex items-center gap-2">
            <CardTitle className="text-sm font-medium text-slate-400">{title}</CardTitle>
            {onEdit && (
              <button onClick={onEdit} className="text-slate-500 hover:text-slate-300 transition-colors">
                <Pencil className="h-3 w-3" />
              </button>
            )}
          </div>
          {showTrend && isNumber && (
            isPositive ? (
              <ArrowUpRight className="h-4 w-4 text-emerald-500" />
            ) : (
              <ArrowDownRight className="h-4 w-4 text-red-500" />
            )
          )}
        </CardHeader>
        <CardContent>
          <div className={`text-2xl font-bold ${isCurrency && isNumber ? (isPositive ? 'text-emerald-400' : 'text-red-500') : 'text-slate-50'}`}>
            {isNumber ? (
              <Counter to={value} prefix={isCurrency ? '$' : ''} suffix={suffix} />
            ) : (
              value
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export const MetricCardSkeleton: React.FC = () => (
    <Card className="bg-slate-800/40 backdrop-blur-sm border-slate-700/50 rounded-xl">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <Skeleton className="h-4 w-20" />
      </CardHeader>
      <CardContent>
        <Skeleton className="h-7 w-32" />
      </CardContent>
    </Card>
);
