import { create } from 'zustand';
import type { Report } from '@/types';

interface ReportState {
  reports: Report[];
  loading: boolean;
  fetchReports: () => Promise<void>;
  createReport: (data: {
    taskId: string;
    taskName: string;
    estuaryName: string;
    tidalType: string;
    flowRate: number;
    includeSalinity: boolean;
    includeSediment: boolean;
    includeDeposition: boolean;
  }) => Promise<Report>;
  downloadReport: (reportId: string) => Promise<void>;
}

const generateMockReports = (): Report[] => [
  {
    id: 'report-001',
    taskId: 'task-001',
    taskName: '长江口淤积预测-2024春季',
    estuaryName: '长江口',
    type: '综合报告',
    status: 'ready',
    size: '2.3 MB',
    exportConfig: {
      includeSalinity: true,
      includeSediment: true,
      includeDeposition: true,
      tidalType: 'spring',
      flowRate: 30000,
    },
    createdAt: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: 'report-002',
    taskId: 'task-003',
    taskName: '黄河口淤积预测-方案B',
    estuaryName: '黄河口',
    type: '综合报告',
    status: 'ready',
    size: '1.8 MB',
    exportConfig: {
      includeSalinity: true,
      includeSediment: true,
      includeDeposition: true,
      tidalType: 'mean',
      flowRate: 25000,
    },
    createdAt: new Date(Date.now() - 172800000).toISOString(),
  },
  {
    id: 'report-003',
    taskId: 'task-005',
    taskName: '钱塘江口淤积预测',
    estuaryName: '钱塘江口',
    type: '专项报告',
    status: 'ready',
    size: '3.1 MB',
    exportConfig: {
      includeSalinity: true,
      includeSediment: true,
      includeDeposition: true,
      tidalType: 'spring',
      flowRate: 20000,
    },
    createdAt: new Date(Date.now() - 259200000).toISOString(),
  },
  {
    id: 'report-004',
    taskId: 'task-007',
    taskName: '珠江口淤积预测',
    estuaryName: '珠江口',
    type: '综合报告',
    status: 'generating',
    size: '-',
    exportConfig: {
      includeSalinity: true,
      includeSediment: true,
      includeDeposition: true,
      tidalType: 'neap',
      flowRate: 35000,
    },
    createdAt: new Date(Date.now() - 3600000).toISOString(),
  },
];

export const useReportStore = create<ReportState>((set, get) => ({
  reports: [],
  loading: false,

  fetchReports: async () => {
    set({ loading: true });
    await new Promise(resolve => setTimeout(resolve, 300));
    set({ reports: generateMockReports(), loading: false });
  },

  createReport: async (data) => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const newReport: Report = {
      id: `report-${Date.now()}`,
      taskId: data.taskId,
      taskName: data.taskName,
      estuaryName: data.estuaryName,
      type: '综合报告',
      status: 'ready',
      size: `${(1.5 + Math.random() * 2).toFixed(1)} MB`,
      exportConfig: {
        includeSalinity: data.includeSalinity,
        includeSediment: data.includeSediment,
        includeDeposition: data.includeDeposition,
        tidalType: data.tidalType,
        flowRate: data.flowRate,
      },
      createdAt: new Date().toISOString(),
    };
    
    set(state => ({ reports: [newReport, ...state.reports] }));
    return newReport;
  },

  downloadReport: async (reportId) => {
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const report = get().reports.find(r => r.id === reportId);
    if (!report) return;

    const tidalLabel = {
      spring: '大潮',
      neap: '小潮',
      mean: '平均潮',
    }[report.exportConfig.tidalType] || report.exportConfig.tidalType;

    const content = `
河口航道淤积预测报告
====================

报告编号: ${report.id}
任务名称: ${report.taskName}
河口: ${report.estuaryName}
生成时间: ${new Date(report.createdAt).toLocaleString()}

配置参数:
- 潮型: ${tidalLabel}
- 流量: ${report.exportConfig.flowRate.toLocaleString()} m³/s
- 包含盐度分布: ${report.exportConfig.includeSalinity ? '是' : '否'}
- 包含冲淤图: ${report.exportConfig.includeSediment ? '是' : '否'}
- 包含淤积厚度曲线: ${report.exportConfig.includeDeposition ? '是' : '否'}

================================================================================

1. 盐度分布分析
================

${report.exportConfig.includeSalinity ? `
盐度云图数据摘要:
- 最大盐度: 32.5 ‰ (口门外)
- 最小盐度: 0.5 ‰ (上游河段)
- 盐水楔长度: 15.2 km
- 盐度分层系数: 0.65

[此处应插入盐度分布云图]

盐度断面分析 (A-A' 断面):
  距离(km)  深度(m)  盐度(‰)
  0         0        0.5
  5         5        8.2
  10        8        20.5
  15        10       28.3
  20        12       31.2
` : '未包含盐度分布分析'}

================================================================================

2. 冲淤分析
============

${report.exportConfig.includeSediment ? `
冲淤分布数据摘要:
- 最大淤积厚度: 1.85 m (航道中段)
- 最大冲刷深度: 0.65 m (口门附近)
- 淤积区域占比: 68%
- 冲刷区域占比: 32%
- 净淤积量: 125.6 万 m³

[此处应插入冲淤分布图]

各河段冲淤统计:
  河段    冲淤类型  平均厚度(m)  体积(万m³)
  上游段  冲刷     -0.25       -15.2
  中段    淤积     +1.20       +85.6
  下游段  淤积     +0.85       +55.2
  口门段  冲刷     -0.35       -20.3
` : '未包含冲淤分析'}

================================================================================

3. 淤积厚度曲线
================

${report.exportConfig.includeDeposition ? `
淤积厚度随时间变化数据:

  时间(天)  淤积厚度(m)  淤积速率(cm/d)
  0         0.00        0.00
  5         0.12        2.40
  10        0.25        2.60
  15        0.42        3.40
  20        0.65        4.60
  25        0.88        4.60
  30        1.12        4.80
  35        1.35        4.60
  40        1.55        4.00
  45        1.72        3.40
  50        1.85        2.60

[此处应插入淤积厚度曲线图]

预测分析:
- 30天预测淤积厚度: 1.12 m
- 60天预测淤积厚度: 2.15 m
- 90天预测淤积厚度: 2.78 m
- 平均淤积速率: 3.1 cm/d
- 推荐疏浚周期: 60天
` : '未包含淤积厚度曲线分析'}

================================================================================

4. 结论与建议
==============

1. 盐淡水混合程度中等，盐水楔活动范围主要在航道中段
2. 淤积主要集中在航道中段，最大淤积厚度达1.85m
3. 建议在30天和60天节点进行疏浚维护
4. 可适当增加上游流量以抑制盐水楔上溯

================================================================================

报告生成系统: 河口航道淤积预测模拟平台
生成时间: ${new Date().toLocaleString()}
`;

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${report.taskName}_${tidalLabel}_${report.exportConfig.flowRate}m³s_报告.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  },
}));
