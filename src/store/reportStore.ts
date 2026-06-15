import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { jsPDF } from 'jspdf';
import type { Report } from '@/types';
import { useTaskStore } from './taskStore';

interface ReportState {
  reports: Report[];
  loading: boolean;
  _initialized: boolean;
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
    status: 'ready',
    size: '2.6 MB',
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

const generateDepositionData = () => {
  const data = [];
  for (let i = 0; i <= 50; i += 5) {
    const thickness = 1.85 * (1 - Math.exp(-i / 20));
    const rate = i === 0 ? 0 : thickness / i * 100 / 30;
    data.push({ day: i, thickness: Number(thickness.toFixed(2)), rate: Number(rate.toFixed(2)) });
  }
  return data;
};

const generateSalinitySectionData = () => {
  return [
    { distance: 0, depth: 0, salinity: 0.5 },
    { distance: 5, depth: 5, salinity: 8.2 },
    { distance: 10, depth: 8, salinity: 20.5 },
    { distance: 15, depth: 10, salinity: 28.3 },
    { distance: 20, depth: 12, salinity: 31.2 },
  ];
};

const generateErosionData = () => {
  return [
    { section: '上游段', type: '冲刷', thickness: -0.25, volume: -15.2 },
    { section: '中段', type: '淤积', thickness: 1.20, volume: 85.6 },
    { section: '下游段', type: '淤积', thickness: 0.85, volume: 55.2 },
    { section: '口门段', type: '冲刷', thickness: -0.35, volume: -20.3 },
  ];
};

const drawLineChart = (
  doc: jsPDF,
  x: number,
  y: number,
  width: number,
  height: number,
  data: { day: number; thickness: number }[],
  title: string
) => {
  const padding = 25;
  const chartWidth = width - padding * 2;
  const chartHeight = height - padding * 2;
  
  doc.setDrawColor(100, 116, 139);
  doc.setLineWidth(0.2);
  doc.rect(x, y, width, height);
  
  doc.setFontSize(10);
  doc.setTextColor(71, 85, 105);
  doc.text(title, x + width / 2, y + 10, { align: 'center' });
  
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text('时间(天)', x + width / 2, y + height - 5, { align: 'center' });
  doc.text('厚度(m)', x + 8, y + height / 2, { align: 'center', angle: 90 });
  
  const maxThickness = Math.max(...data.map(d => d.thickness)) * 1.1;
  const maxDay = Math.max(...data.map(d => d.day));
  
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.1);
  for (let i = 0; i <= 5; i++) {
    const yPos = y + padding + (chartHeight / 5) * i;
    doc.line(x + padding, yPos, x + width - padding, yPos);
    
    const value = (maxThickness * (5 - i) / 5).toFixed(1);
    doc.setFontSize(7);
    doc.setTextColor(148, 163, 184);
    doc.text(value, x + padding - 3, yPos + 1, { align: 'right' });
  }
  
  for (let i = 0; i <= 5; i++) {
    const xPos = x + padding + (chartWidth / 5) * i;
    doc.line(xPos, y + padding, xPos, y + height - padding);
    
    const value = Math.round((maxDay * i) / 5);
    doc.setFontSize(7);
    doc.setTextColor(148, 163, 184);
    doc.text(String(value), xPos, y + height - padding + 8, { align: 'center' });
  }
  
  doc.setDrawColor(249, 115, 22);
  doc.setFillColor(249, 115, 22, 0.3);
  doc.setLineWidth(0.8);
  
  const points: [number, number][] = data.map(d => {
    const xPos = x + padding + (d.day / maxDay) * chartWidth;
    const yPos = y + padding + chartHeight - (d.thickness / maxThickness) * chartHeight;
    return [xPos, yPos];
  });
  
  doc.lines([points.map(p => [p[0] - points[0][0], p[1] - points[0][1]])], points[0][0], points[0][1], 'S');
  
  doc.setLineWidth(0.1);
  doc.setFillColor(249, 115, 22, 0.3);
  const areaPath: [number, number][] = [
    ...points,
    [x + padding + chartWidth, y + padding + chartHeight],
    [x + padding, y + padding + chartHeight],
    points[0],
  ];
  for (let i = 0; i < areaPath.length - 1; i++) {
    const [x1, y1] = areaPath[i];
    const [x2, y2] = areaPath[i + 1];
    const steps = 20;
    for (let j = 0; j < steps; j++) {
      const t = j / steps;
      const px = x1 + (x2 - x1) * t;
      const py = y1 + (y2 - y1) * t;
      doc.line(px, py, px, y + padding + chartHeight);
    }
  }
  
  points.forEach((p, i) => {
    if (i % 2 === 0) {
      doc.setFillColor(249, 115, 22);
      doc.circle(p[0], p[1], 1.5, 'F');
    }
  });
};

const drawSalinityHeatmap = (
  doc: jsPDF,
  x: number,
  y: number,
  width: number,
  height: number,
  title: string
) => {
  const padding = 25;
  const cellWidth = (width - padding * 2) / 10;
  const cellHeight = (height - padding * 2) / 6;
  
  doc.setDrawColor(100, 116, 139);
  doc.setLineWidth(0.2);
  doc.rect(x, y, width, height);
  
  doc.setFontSize(10);
  doc.setTextColor(71, 85, 105);
  doc.text(title, x + width / 2, y + 10, { align: 'center' });
  
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text('距离(km)', x + width / 2, y + height - 5, { align: 'center' });
  doc.text('深度(m)', x + 8, y + height / 2, { align: 'center', angle: 90 });
  
  for (let j = 0; j < 6; j++) {
    doc.setFontSize(7);
    doc.setTextColor(148, 163, 184);
    doc.text(String(j * 2), x + padding - 3, y + padding + cellHeight * j + cellHeight / 2 + 2, { align: 'right' });
  }
  
  for (let i = 0; i < 10; i++) {
    doc.setFontSize(7);
    doc.setTextColor(148, 163, 184);
    doc.text(String(i * 2), x + padding + cellWidth * i + cellWidth / 2, y + height - padding + 8, { align: 'center' });
  }
  
  for (let i = 0; i < 10; i++) {
    for (let j = 0; j < 6; j++) {
      const distance = i * 2;
      const depth = j * 2;
      const baseSalinity = 0.5 + (distance / 20) * 25 + (depth / 12) * 5;
      const salinity = Math.min(35, baseSalinity + (Math.random() - 0.5) * 3);
      
      const ratio = salinity / 35;
      const r = Math.round(6 + ratio * 243);
      const g = Math.round(182 * (1 - ratio));
      const b = Math.round(212 * (1 - ratio));
      
      doc.setFillColor(r, g, b);
      doc.rect(
        x + padding + cellWidth * i,
        y + padding + cellHeight * j,
        cellWidth,
        cellHeight,
        'F'
      );
      
      doc.setFontSize(6);
      doc.setTextColor(ratio > 0.5 ? 255 : 50);
      doc.text(
        salinity.toFixed(1),
        x + padding + cellWidth * i + cellWidth / 2,
        y + padding + cellHeight * j + cellHeight / 2 + 1,
        { align: 'center' }
      );
    }
  }
  
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.1);
  for (let i = 0; i <= 10; i++) {
    doc.line(x + padding + cellWidth * i, y + padding, x + padding + cellWidth * i, y + height - padding);
  }
  for (let j = 0; j <= 6; j++) {
    doc.line(x + padding, y + padding + cellHeight * j, x + width - padding, y + padding + cellHeight * j);
  }
  
  const barX = x + width - padding + 8;
  const barY = y + padding;
  const barWidth = 8;
  const barHeight = height - padding * 2;
  
  for (let i = 0; i < 10; i++) {
    const ratio = i / 9;
    const r = Math.round(6 + ratio * 243);
    const g = Math.round(182 * (1 - ratio));
    const b = Math.round(212 * (1 - ratio));
    doc.setFillColor(r, g, b);
    doc.rect(barX, barY + (barHeight / 10) * i, barWidth, barHeight / 10 + 0.5, 'F');
  }
  
  doc.setFontSize(7);
  doc.setTextColor(148, 163, 184);
  doc.text('0‰', barX + barWidth + 3, barY + 3);
  doc.text('35‰', barX + barWidth + 3, barY + barHeight);
};

const drawErosionMap = (
  doc: jsPDF,
  x: number,
  y: number,
  width: number,
  height: number,
  title: string,
  data: { section: string; type: string; thickness: number; volume: number }[]
) => {
  const padding = 25;
  
  doc.setDrawColor(100, 116, 139);
  doc.setLineWidth(0.2);
  doc.rect(x, y, width, height);
  
  doc.setFontSize(10);
  doc.setTextColor(71, 85, 105);
  doc.text(title, x + width / 2, y + 10, { align: 'center' });
  
  const chartX = x + padding;
  const chartY = y + padding;
  const chartWidth = width - padding * 2 - 40;
  const chartHeight = height - padding * 2;
  const barWidth = chartWidth / data.length - 8;
  
  const maxValue = Math.max(...data.map(d => Math.abs(d.thickness))) * 1.2;
  
  const zeroY = chartY + chartHeight / 2;
  
  data.forEach((d, i) => {
    const barX = chartX + 4 + i * (chartWidth / data.length);
    const barHeight = (Math.abs(d.thickness) / maxValue) * (chartHeight / 2);
    
    if (d.type === '淤积') {
      doc.setFillColor(239, 68, 68);
      doc.rect(barX, zeroY - barHeight, barWidth, barHeight, 'F');
    } else {
      doc.setFillColor(59, 130, 246);
      doc.rect(barX, zeroY, barWidth, barHeight, 'F');
    }
    
    doc.setFontSize(8);
    doc.setTextColor(71, 85, 105);
    doc.text(d.section, barX + barWidth / 2, chartY + chartHeight + 12, { align: 'center' });
    
    doc.setFontSize(7);
    doc.setTextColor(100, 116, 139);
    doc.text(`${d.thickness.toFixed(2)}m`, barX + barWidth / 2, 
      d.type === '淤积' ? zeroY - barHeight - 3 : zeroY + barHeight + 8, { align: 'center' });
  });
  
  doc.setDrawColor(148, 163, 184);
  doc.setLineWidth(0.3);
  doc.line(chartX, zeroY, chartX + chartWidth, zeroY);
  
  doc.setFontSize(8);
  doc.setTextColor(239, 68, 68);
  doc.rect(x + width - 35, y + padding, 8, 8, 'F');
  doc.text('淤积', x + width - 24, y + padding + 7);
  
  doc.setTextColor(59, 130, 246);
  doc.rect(x + width - 35, y + padding + 12, 8, 8, 'F');
  doc.text('冲刷', x + width - 24, y + padding + 19);
  
  doc.setFontSize(7);
  doc.setTextColor(148, 163, 184);
  doc.text('厚度(m)', x + 8, y + height / 2, { align: 'center', angle: 90 });
};

export const useReportStore = create<ReportState>()(
  persist(
    (set, get) => ({
      reports: [],
      loading: false,
      _initialized: false,

      fetchReports: async () => {
        set({ loading: true });
        await new Promise(resolve => setTimeout(resolve, 300));
        
        const state = get();
        if (!state._initialized || state.reports.length === 0) {
          set({ reports: generateMockReports(), _initialized: true, loading: false });
        } else {
          set({ loading: false });
        }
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
        
        set(state => ({ 
          reports: [newReport, ...state.reports],
          _initialized: true,
        }));
        
        useTaskStore.getState().addOperationLog(
          data.taskId,
          '生成报告',
          `生成报告 - 潮型：${data.tidalType}，流量：${data.flowRate.toLocaleString()} m³/s`
        );
        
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

        const doc = new jsPDF({
          orientation: 'portrait',
          unit: 'mm',
          format: 'a4',
        });

        const pageWidth = doc.internal.pageSize.getWidth();
        const pageHeight = doc.internal.pageSize.getHeight();
        const margin = 15;
        let currentY = margin;

        doc.setFillColor(15, 23, 42);
        doc.rect(0, 0, pageWidth, 35, 'F');
        
        doc.setFontSize(20);
        doc.setTextColor(255, 255, 255);
        doc.text('河口航道淤积预测报告', pageWidth / 2, 22, { align: 'center' });
        
        doc.setFontSize(10);
        doc.setTextColor(148, 163, 184);
        doc.text(`ESTUARY SEDIMENTATION PREDICTION REPORT`, pageWidth / 2, 30, { align: 'center' });

        currentY = 45;
        
        doc.setFillColor(248, 250, 252);
        doc.roundedRect(margin, currentY, pageWidth - margin * 2, 45, 3, 3, 'F');
        
        doc.setDrawColor(6, 182, 212);
        doc.setLineWidth(1);
        doc.line(margin, currentY, margin, currentY + 45);
        
        doc.setFontSize(11);
        doc.setTextColor(15, 23, 42);
        doc.setFont('helvetica', 'bold');
        doc.text('报告基本信息', margin + 8, currentY + 8);
        
        doc.setFontSize(9);
        doc.setTextColor(71, 85, 105);
        doc.setFont('helvetica', 'normal');
        
        const infoData = [
          { label: '报告编号', value: report.id },
          { label: '任务名称', value: report.taskName },
          { label: '河口', value: report.estuaryName },
          { label: '生成时间', value: new Date(report.createdAt).toLocaleString('zh-CN') },
          { label: '潮型', value: tidalLabel },
          { label: '流量', value: `${report.exportConfig.flowRate.toLocaleString()} m³/s` },
          { label: '报告类型', value: report.type },
          { label: '文件大小', value: report.size || '-' },
        ];
        
        infoData.forEach((item, i) => {
          const col = i % 2;
          const row = Math.floor(i / 2);
          const x = margin + 8 + col * 90;
          const y = currentY + 18 + row * 8;
          
          doc.setFontSize(8);
          doc.setTextColor(100, 116, 139);
          doc.text(`${item.label}:`, x, y);
          doc.setTextColor(30, 41, 59);
          doc.setFont('helvetica', 'bold');
          doc.text(item.value, x + 25, y);
          doc.setFont('helvetica', 'normal');
        });
        
        currentY += 55;

        const contentItems = [];
        if (report.exportConfig.includeSalinity) contentItems.push('盐度分布');
        if (report.exportConfig.includeSediment) contentItems.push('冲淤分析');
        if (report.exportConfig.includeDeposition) contentItems.push('淤积曲线');
        
        doc.setFontSize(9);
        doc.setTextColor(100, 116, 139);
        doc.text(`包含内容：${contentItems.join('、')}`, margin + 8, currentY);
        
        currentY += 12;

        if (report.exportConfig.includeSalinity) {
          doc.setFillColor(248, 250, 252);
          doc.roundedRect(margin, currentY, pageWidth - margin * 2, 12, 3, 3, 'F');
          doc.setDrawColor(6, 182, 212);
          doc.setLineWidth(1);
          doc.line(margin, currentY, margin, currentY + 12);
          
          doc.setFontSize(12);
          doc.setTextColor(6, 182, 212);
          doc.setFont('helvetica', 'bold');
          doc.text('1. 盐度分布分析', margin + 8, currentY + 8);
          currentY += 20;
          
          doc.setFontSize(10);
          doc.setTextColor(15, 23, 42);
          doc.setFont('helvetica', 'bold');
          doc.text('盐度云图数据摘要', margin, currentY);
          currentY += 7;
          
          const salinitySummary = [
            { label: '最大盐度', value: '32.5 ‰', desc: '口门外' },
            { label: '最小盐度', value: '0.5 ‰', desc: '上游河段' },
            { label: '盐水楔长度', value: '15.2 km', desc: '-' },
            { label: '盐度分层系数', value: '0.65', desc: '中等分层' },
          ];
          
          salinitySummary.forEach(item => {
            doc.setFontSize(9);
            doc.setTextColor(100, 116, 139);
            doc.setFont('helvetica', 'normal');
            doc.text(`• ${item.label}:`, margin, currentY);
            doc.setTextColor(30, 41, 59);
            doc.setFont('helvetica', 'bold');
            doc.text(item.value, margin + 35, currentY);
            doc.setTextColor(148, 163, 184);
            doc.setFont('helvetica', 'normal');
            doc.text(`(${item.desc})`, margin + 55, currentY);
            currentY += 6;
          });
          
          currentY += 5;
          
          drawSalinityHeatmap(doc, margin, currentY, pageWidth - margin * 2, 75, '盐度分布云图 (‰)');
          currentY += 85;
          
          doc.setFontSize(10);
          doc.setTextColor(15, 23, 42);
          doc.setFont('helvetica', 'bold');
          doc.text('盐度断面分析 (A-A\' 断面)', margin, currentY);
          currentY += 7;
          
          doc.setFillColor(255, 255, 255);
          doc.setDrawColor(203, 213, 225);
          doc.setLineWidth(0.2);
          
          const tableX = margin;
          const tableY = currentY;
          const colWidths = [35, 35, 35, 35];
          
          doc.setFillColor(241, 245, 249);
          ['距离(km)', '深度(m)', '盐度(‰)', '位置'].forEach((header, i) => {
            doc.rect(tableX + colWidths.slice(0, i).reduce((a, b) => a + b, 0), tableY, colWidths[i], 8, 'FD');
            doc.setFontSize(8);
            doc.setTextColor(71, 85, 105);
            doc.setFont('helvetica', 'bold');
            doc.text(header, tableX + colWidths.slice(0, i).reduce((a, b) => a + b, 0) + colWidths[i] / 2, tableY + 5, { align: 'center' });
          });
          
          generateSalinitySectionData().forEach((row, rowIndex) => {
            const y = tableY + 8 + rowIndex * 7;
            const rowData = [String(row.distance), String(row.depth), String(row.salinity), rowIndex === 0 ? '上游' : rowIndex === 4 ? '口门外' : '中段'];
            
            rowData.forEach((cell, colIndex) => {
              doc.rect(tableX + colWidths.slice(0, colIndex).reduce((a, b) => a + b, 0), y, colWidths[colIndex], 7, 'D');
              doc.setFontSize(8);
              doc.setTextColor(30, 41, 59);
              doc.setFont('helvetica', 'normal');
              doc.text(cell, tableX + colWidths.slice(0, colIndex).reduce((a, b) => a + b, 0) + colWidths[colIndex] / 2, y + 4.5, { align: 'center' });
            });
          });
          
          currentY += 45;
          
          if (currentY > pageHeight - 50) {
            doc.addPage();
            currentY = margin;
          }
        }

        if (report.exportConfig.includeSediment) {
          doc.setFillColor(248, 250, 252);
          doc.roundedRect(margin, currentY, pageWidth - margin * 2, 12, 3, 3, 'F');
          doc.setDrawColor(249, 115, 22);
          doc.setLineWidth(1);
          doc.line(margin, currentY, margin, currentY + 12);
          
          doc.setFontSize(12);
          doc.setTextColor(249, 115, 22);
          doc.setFont('helvetica', 'bold');
          doc.text('2. 冲淤分析', margin + 8, currentY + 8);
          currentY += 20;
          
          doc.setFontSize(10);
          doc.setTextColor(15, 23, 42);
          doc.setFont('helvetica', 'bold');
          doc.text('冲淤分布数据摘要', margin, currentY);
          currentY += 7;
          
          const erosionSummary = [
            { label: '最大淤积厚度', value: '1.85 m', desc: '航道中段' },
            { label: '最大冲刷深度', value: '0.65 m', desc: '口门附近' },
            { label: '淤积区域占比', value: '68%', desc: '-' },
            { label: '冲刷区域占比', value: '32%', desc: '-' },
            { label: '净淤积量', value: '125.6 万 m³', desc: '-' },
          ];
          
          erosionSummary.forEach(item => {
            doc.setFontSize(9);
            doc.setTextColor(100, 116, 139);
            doc.setFont('helvetica', 'normal');
            doc.text(`• ${item.label}:`, margin, currentY);
            doc.setTextColor(30, 41, 59);
            doc.setFont('helvetica', 'bold');
            doc.text(item.value, margin + 35, currentY);
            doc.setTextColor(148, 163, 184);
            doc.setFont('helvetica', 'normal');
            doc.text(`(${item.desc})`, margin + 58, currentY);
            currentY += 6;
          });
          
          currentY += 5;
          
          drawErosionMap(doc, margin, currentY, pageWidth - margin * 2, 65, '各河段冲淤分布图', generateErosionData());
          currentY += 75;
          
          doc.setFontSize(10);
          doc.setTextColor(15, 23, 42);
          doc.setFont('helvetica', 'bold');
          doc.text('各河段冲淤统计表', margin, currentY);
          currentY += 7;
          
          const eTableX = margin;
          const eTableY = currentY;
          const eColWidths = [30, 25, 35, 40, 35];
          
          doc.setFillColor(241, 245, 249);
          ['河段', '冲淤类型', '平均厚度(m)', '体积(万m³)', '占比'].forEach((header, i) => {
            doc.rect(eTableX + eColWidths.slice(0, i).reduce((a, b) => a + b, 0), eTableY, eColWidths[i], 8, 'FD');
            doc.setFontSize(8);
            doc.setTextColor(71, 85, 105);
            doc.setFont('helvetica', 'bold');
            doc.text(header, eTableX + eColWidths.slice(0, i).reduce((a, b) => a + b, 0) + eColWidths[i] / 2, eTableY + 5, { align: 'center' });
          });
          
          generateErosionData().forEach((row, rowIndex) => {
            const y = eTableY + 8 + rowIndex * 7;
            const rowData = [row.section, row.type, row.thickness.toFixed(2), row.volume.toFixed(1), row.type === '淤积' ? '68%' : '32%'];
            
            rowData.forEach((cell, colIndex) => {
              doc.rect(eTableX + eColWidths.slice(0, colIndex).reduce((a, b) => a + b, 0), y, eColWidths[colIndex], 7, 'D');
              doc.setFontSize(8);
              doc.setTextColor(colIndex === 1 ? (cell === '淤积' ? 239 : 59) : 30, colIndex === 1 ? (cell === '淤积' ? 68 : 130) : 41, colIndex === 1 ? (cell === '淤积' ? 68 : 246) : 59);
              doc.setFont('helvetica', colIndex === 1 ? 'bold' : 'normal');
              doc.text(cell, eTableX + eColWidths.slice(0, colIndex).reduce((a, b) => a + b, 0) + eColWidths[colIndex] / 2, y + 4.5, { align: 'center' });
            });
          });
          
          currentY += 45;
          
          if (currentY > pageHeight - 50) {
            doc.addPage();
            currentY = margin;
          }
        }

        if (report.exportConfig.includeDeposition) {
          doc.setFillColor(248, 250, 252);
          doc.roundedRect(margin, currentY, pageWidth - margin * 2, 12, 3, 3, 'F');
          doc.setDrawColor(16, 185, 129);
          doc.setLineWidth(1);
          doc.line(margin, currentY, margin, currentY + 12);
          
          doc.setFontSize(12);
          doc.setTextColor(16, 185, 129);
          doc.setFont('helvetica', 'bold');
          doc.text('3. 淤积厚度曲线', margin + 8, currentY + 8);
          currentY += 20;
          
          doc.setFontSize(10);
          doc.setTextColor(15, 23, 42);
          doc.setFont('helvetica', 'bold');
          doc.text('淤积厚度随时间变化数据', margin, currentY);
          currentY += 7;
          
          const depositionData = generateDepositionData();
          const chartData = depositionData.map(d => ({ day: d.day, thickness: d.thickness }));
          
          drawLineChart(doc, margin, currentY, pageWidth - margin * 2, 65, chartData, '淤积厚度变化曲线');
          currentY += 75;
          
          doc.setFontSize(10);
          doc.setTextColor(15, 23, 42);
          doc.setFont('helvetica', 'bold');
          doc.text('淤积厚度数据表', margin, currentY);
          currentY += 7;
          
          const dTableX = margin;
          const dTableY = currentY;
          const dColWidths = [35, 40, 40, 35];
          
          doc.setFillColor(241, 245, 249);
          ['时间(天)', '淤积厚度(m)', '淤积速率(cm/d)', '累积量(万m³)'].forEach((header, i) => {
            doc.rect(dTableX + dColWidths.slice(0, i).reduce((a, b) => a + b, 0), dTableY, dColWidths[i], 8, 'FD');
            doc.setFontSize(8);
            doc.setTextColor(71, 85, 105);
            doc.setFont('helvetica', 'bold');
            doc.text(header, dTableX + dColWidths.slice(0, i).reduce((a, b) => a + b, 0) + dColWidths[i] / 2, dTableY + 5, { align: 'center' });
          });
          
          depositionData.filter((_, i) => i % 2 === 0).forEach((row, rowIndex) => {
            const y = dTableY + 8 + rowIndex * 7;
            const volume = (125.6 * row.thickness / 1.85).toFixed(1);
            const rowData = [String(row.day), row.thickness.toFixed(2), row.rate.toFixed(2), volume];
            
            rowData.forEach((cell, colIndex) => {
              doc.rect(dTableX + dColWidths.slice(0, colIndex).reduce((a, b) => a + b, 0), y, dColWidths[colIndex], 7, 'D');
              doc.setFontSize(8);
              doc.setTextColor(30, 41, 59);
              doc.setFont('helvetica', 'normal');
              doc.text(cell, dTableX + dColWidths.slice(0, colIndex).reduce((a, b) => a + b, 0) + dColWidths[colIndex] / 2, y + 4.5, { align: 'center' });
            });
          });
          
          currentY += 45;
          
          doc.setFontSize(10);
          doc.setTextColor(15, 23, 42);
          doc.setFont('helvetica', 'bold');
          doc.text('预测分析', margin, currentY);
          currentY += 7;
          
          const predictions = [
            { label: '30天预测淤积厚度', value: '1.12 m', color: '16, 185, 129' },
            { label: '60天预测淤积厚度', value: '2.15 m', color: '249, 115, 22' },
            { label: '90天预测淤积厚度', value: '2.78 m', color: '239, 68, 68' },
            { label: '平均淤积速率', value: '3.1 cm/d', color: '6, 182, 212' },
            { label: '推荐疏浚周期', value: '60天', color: '139, 92, 246' },
          ];
          
          predictions.forEach(item => {
            const [r, g, b] = item.color.split(', ').map(Number);
            doc.setFillColor(r, g, b, 15);
            doc.roundedRect(margin, currentY - 4, pageWidth - margin * 2, 8, 2, 2, 'F');
            doc.setDrawColor(r, g, b);
            doc.setLineWidth(0.5);
            doc.roundedRect(margin, currentY - 4, pageWidth - margin * 2, 8, 2, 2, 'D');
            
            doc.setFontSize(9);
            doc.setTextColor(100, 116, 139);
            doc.setFont('helvetica', 'normal');
            doc.text(`• ${item.label}:`, margin + 5, currentY + 1.5);
            doc.setTextColor(r, g, b);
            doc.setFont('helvetica', 'bold');
            doc.text(item.value, margin + 55, currentY + 1.5);
            currentY += 10;
          });
          
          currentY += 5;
          
          if (currentY > pageHeight - 50) {
            doc.addPage();
            currentY = margin;
          }
        }

        doc.setFillColor(248, 250, 252);
        doc.roundedRect(margin, currentY, pageWidth - margin * 2, 12, 3, 3, 'F');
        doc.setDrawColor(139, 92, 246);
        doc.setLineWidth(1);
        doc.line(margin, currentY, margin, currentY + 12);
        
        doc.setFontSize(12);
        doc.setTextColor(139, 92, 246);
        doc.setFont('helvetica', 'bold');
        doc.text('4. 结论与建议', margin + 8, currentY + 8);
        currentY += 20;
        
        const conclusions = [
          '盐淡水混合程度中等，盐水楔活动范围主要在航道中段，对航道淤积影响显著。',
          '淤积主要集中在航道中段，最大淤积厚度达1.85m，需重点关注该区域的维护。',
          '建议在30天和60天节点进行疏浚维护，确保航道水深满足通航要求。',
          '可适当增加上游流量10%-15%以抑制盐水楔上溯，减少泥沙淤积。',
          '建议在下一周期的计算中增加实测数据率定，提高模型预测精度。',
        ];
        
        conclusions.forEach((item, i) => {
          doc.setFillColor(59, 130, 246, 20);
          doc.circle(margin + 4, currentY - 2, 2, 'F');
          
          doc.setFontSize(9.5);
          doc.setTextColor(30, 41, 59);
          doc.setFont('helvetica', 'normal');
          doc.text(`${i + 1}. ${item}`, margin + 10, currentY + 1, { maxWidth: pageWidth - margin * 2 - 15 });
          currentY += 10;
        });

        currentY = pageHeight - 30;
        
        doc.setDrawColor(203, 213, 225);
        doc.setLineWidth(0.3);
        doc.line(margin, currentY, pageWidth - margin, currentY);
        
        doc.setFontSize(8);
        doc.setTextColor(148, 163, 184);
        doc.text('报告生成系统：河口航道淤积预测模拟平台', margin, currentY + 8);
        doc.text(`生成时间：${new Date().toLocaleString('zh-CN')}`, pageWidth - margin, currentY + 8, { align: 'right' });
        
        doc.setFontSize(10);
        doc.setTextColor(6, 182, 212);
        doc.setFont('helvetica', 'bold');
        doc.text('ESTUARY SIMULATION PLATFORM', pageWidth / 2, currentY + 18, { align: 'center' });

        const fileName = `${report.taskName}_${tidalLabel}_${report.exportConfig.flowRate}m³s_报告.pdf`;
        doc.save(fileName);
        
        useTaskStore.getState().addOperationLog(
          report.taskId,
          '下载报告',
          `下载报告：${fileName}`
        );
      },
    }),
    {
      name: 'report-storage',
      partialize: (state) => ({
        reports: state.reports,
        _initialized: state._initialized,
      }),
    }
  )
);
