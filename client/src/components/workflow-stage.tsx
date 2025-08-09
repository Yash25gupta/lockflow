interface WorkflowStageProps {
  step: number;
  title: string;
  description: string;
  count: number;
  countLabel: string;
  color: string;
}

export default function WorkflowStage({ 
  step, 
  title, 
  description, 
  count, 
  countLabel, 
  color 
}: WorkflowStageProps) {
  return (
    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
      <div className="flex items-center">
        <div className={`w-10 h-10 ${color} text-white rounded-full flex items-center justify-center font-semibold`}>
          {step}
        </div>
        <div className="ml-4">
          <h4 className="font-medium text-secondary">{title}</h4>
          <p className="text-sm text-gray-600">{description}</p>
        </div>
      </div>
      <div className="text-right">
        <p className="text-sm text-gray-600">{countLabel}</p>
        <p className="font-semibold text-secondary">{count} orders</p>
      </div>
    </div>
  );
}
