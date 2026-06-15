import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  ArrowLeft, 
  Upload, 
  Check, 
  ChevronRight,
  MapPin,
  Droplets,
  Layers,
  Activity,
  FileText,
  AlertCircle,
  Info,
  AlertTriangle,
  Bell,
  User
} from 'lucide-react';
import { useTaskStore } from '@/store/taskStore';
import { getEstuaryList, validateBoundaryConditions, validateSedimentParams } from '@/utils';
import { TIDAL_TYPES, PRIORITY_OPTIONS } from '@/constants';
import { formatDate } from '@/utils';

const steps = [
  { id: 'basic', label: '基本信息', icon: FileText },
  { id: 'boundary', label: '边界条件', icon: Droplets },
  { id: 'sediment', label: '泥沙参数', icon: Layers },
  { id: 'grid', label: '网格配置', icon: Activity },
  { id: 'confirm', label: '确认提交', icon: Check },
];

export default function NewTask() {
  const navigate = useNavigate();
  const { createTask, isEstuaryPaused, getPausedEstuaries } = useTaskStore();
  const [currentStep, setCurrentStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [pausedEstuaries, setPausedEstuaries] = useState<Array<{estuaryId: string; estuaryName: string; reason: string; deviationCount: number; notifiedAt: string; notifiedTo: string}>>([]);

  useEffect(() => {
    getPausedEstuaries().then(setPausedEstuaries);
  }, [getPausedEstuaries]);

  const [formData, setFormData] = useState({
    estuaryId: 'est-001',
    estuaryName: '长江口',
    name: '',
    description: '',
    priority: 'medium',
    boundaryConditions: {
      upstreamFlow: 30000,
      tidalRange: 2.5,
      tidalType: 'spring',
      seaLevel: 0,
      windSpeed: 5,
      windDirection: 135,
    },
    sedimentParams: {
      sedimentConcentration: 0.3,
      medianGrainSize: 0.05,
      settlingVelocity: 0.001,
      erosionCoefficient: 0.0005,
      depositionCoefficient: 0.001,
    },
    gridConfig: {
      gridSize: 'medium',
      resolution: 50,
      boundaryLayers: 3,
    },
    hydroConfig: {
      calculationDuration: 72,
      timeStep: 600,
      turbulenceModel: 'k-epsilon',
    },
  });

  const estuaries = getEstuaryList();

  const handleInputChange = (section: string, field: string, value: string | number) => {
    setFormData(prev => ({
      ...prev,
      [section]: {
        ...(prev as Record<string, unknown>)[section] as Record<string, unknown>,
        [field]: value,
      },
    }));
    setErrors([]);
  };

  const handleBasicChange = (field: string, value: string) => {
    if (field === 'estuaryId') {
      const estuary = estuaries.find(e => e.id === value);
      setFormData(prev => ({
        ...prev,
        estuaryId: value,
        estuaryName: estuary?.name || '',
      }));
    } else {
      setFormData(prev => ({ ...prev, [field]: value }));
    }
  };

  const validateStep = (step: number): boolean => {
    const newErrors: string[] = [];
    
    switch (step) {
      case 0:
        if (!formData.name.trim()) newErrors.push('请输入任务名称');
        if (!formData.estuaryId) newErrors.push('请选择河口');
        break;
      case 1:
        const bcResult = validateBoundaryConditions(formData.boundaryConditions as Record<string, unknown>);
        if (!bcResult.valid) newErrors.push(...bcResult.errors);
        break;
      case 2:
        const sedResult = validateSedimentParams(formData.sedimentParams as Record<string, unknown>);
        if (!sedResult.valid) newErrors.push(...sedResult.errors);
        break;
    }
    
    setErrors(newErrors);
    return newErrors.length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => Math.min(prev + 1, steps.length - 1));
    }
  };

  const handlePrev = () => {
    setCurrentStep(prev => Math.max(prev - 1, 0));
    setErrors([]);
  };

  const handleSubmit = async () => {
    if (isEstuaryPaused(formData.estuaryId)) {
      setErrors(['该河口已因连续三次淤积量偏差超过20%被暂停，暂时无法提交新任务。请联系首席科学家解锁。']);
      return;
    }
    
    setSubmitting(true);
    try {
      const newTask = await createTask({
        estuaryId: formData.estuaryId,
        estuaryName: formData.estuaryName,
        name: formData.name,
        description: formData.description,
        priority: formData.priority as 'low' | 'medium' | 'high',
        params: {
          id: `params-${Date.now()}`,
          taskId: '',
          boundaryConditions: formData.boundaryConditions,
          sedimentParams: formData.sedimentParams,
          gridConfig: formData.gridConfig,
          hydroConfig: formData.hydroConfig,
        },
      });
      navigate(`/tasks/${newTask.id}`);
    } finally {
      setSubmitting(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      console.log('上传文件:', files[0].name);
    }
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 0:
        return (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  任务名称 <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => handleBasicChange('name', e.target.value)}
                  placeholder="请输入任务名称"
                  className="w-full h-11 px-4 rounded-lg bg-slate-900/50 border border-slate-700/50 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500/50 focus:ring-2 focus:ring-cyan-500/20 transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  选择河口 <span className="text-red-400">*</span>
                </label>
                <div className="relative">
                  <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <select
                    value={formData.estuaryId}
                    onChange={(e) => handleBasicChange('estuaryId', e.target.value)}
                    className="w-full h-11 pl-10 pr-4 rounded-lg bg-slate-900/50 border border-slate-700/50 text-white focus:outline-none focus:border-cyan-500/50 focus:ring-2 focus:ring-cyan-500/20 transition-all appearance-none"
                  >
                    {estuaries.map(estuary => {
                      const isPaused = isEstuaryPaused(estuary.id);
                      return (
                        <option key={estuary.id} value={estuary.id} disabled={isPaused}>
                          {estuary.name} - {estuary.location}{isPaused ? ' (已暂停)' : ''}
                        </option>
                      );
                    })}
                  </select>
                </div>
                {isEstuaryPaused(formData.estuaryId) && (
                  <div className="mt-3">
                    <div className="flex items-start gap-3 p-4 bg-red-500/10 border border-red-500/30 rounded-xl">
                      <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                      <div className="flex-1">
                        <p className="text-red-300 text-sm font-medium mb-2">该河口已暂停新任务提交</p>
                        <p className="text-red-400 text-sm mb-3">
                          {pausedEstuaries.find(e => e.estuaryId === formData.estuaryId)?.reason || '连续三次淤积量偏差超过20%'}
                        </p>
                        <div className="bg-slate-900/50 rounded-lg p-3">
                          <div className="flex items-center gap-2 mb-2">
                            <Bell className="w-4 h-4 text-purple-400" />
                            <span className="text-purple-300 text-sm font-medium">通知记录</span>
                          </div>
                          <div className="space-y-2">
                            {pausedEstuaries.filter(e => e.estuaryId === formData.estuaryId).map((p, i) => (
                              <div key={i} className="flex items-start gap-2 text-xs">
                                <User className="w-3.5 h-3.5 text-slate-500 mt-0.5" />
                                <div>
                                  <p className="text-slate-300">已通知：{p.notifiedTo}</p>
                                  <p className="text-slate-500">通知时间：{formatDate(p.notifiedAt)}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                优先级
              </label>
              <div className="flex gap-3">
                {PRIORITY_OPTIONS.map(p => (
                  <button
                    key={p.value}
                    onClick={() => handleBasicChange('priority', p.value)}
                    className={`flex-1 py-2.5 px-4 rounded-lg border text-sm font-medium transition-all ${
                      formData.priority === p.value
                        ? 'border-cyan-500/50 bg-cyan-500/10 text-cyan-400'
                        : 'border-slate-700/50 bg-slate-900/30 text-slate-400 hover:border-slate-600'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                任务描述
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => handleBasicChange('description', e.target.value)}
                placeholder="请输入任务描述..."
                rows={4}
                className="w-full px-4 py-3 rounded-lg bg-slate-900/50 border border-slate-700/50 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500/50 focus:ring-2 focus:ring-cyan-500/20 transition-all resize-none"
              />
            </div>
          </motion.div>
        );

      case 1:
        return (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  上游流量 (m³/s)
                </label>
                <input
                  type="number"
                  value={formData.boundaryConditions.upstreamFlow}
                  onChange={(e) => handleInputChange('boundaryConditions', 'upstreamFlow', Number(e.target.value))}
                  className="w-full h-11 px-4 rounded-lg bg-slate-900/50 border border-slate-700/50 text-white focus:outline-none focus:border-cyan-500/50 focus:ring-2 focus:ring-cyan-500/20 transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  潮差 (m)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={formData.boundaryConditions.tidalRange}
                  onChange={(e) => handleInputChange('boundaryConditions', 'tidalRange', Number(e.target.value))}
                  className="w-full h-11 px-4 rounded-lg bg-slate-900/50 border border-slate-700/50 text-white focus:outline-none focus:border-cyan-500/50 focus:ring-2 focus:ring-cyan-500/20 transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  潮型
                </label>
                <select
                  value={formData.boundaryConditions.tidalType}
                  onChange={(e) => handleInputChange('boundaryConditions', 'tidalType', e.target.value)}
                  className="w-full h-11 px-4 rounded-lg bg-slate-900/50 border border-slate-700/50 text-white focus:outline-none focus:border-cyan-500/50 focus:ring-2 focus:ring-cyan-500/20 transition-all appearance-none"
                >
                  {TIDAL_TYPES.map(t => (
                    <option key={t.value} value={t.value}>{t.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  海平面 (m)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={formData.boundaryConditions.seaLevel}
                  onChange={(e) => handleInputChange('boundaryConditions', 'seaLevel', Number(e.target.value))}
                  className="w-full h-11 px-4 rounded-lg bg-slate-900/50 border border-slate-700/50 text-white focus:outline-none focus:border-cyan-500/50 focus:ring-2 focus:ring-cyan-500/20 transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  风速 (m/s)
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={formData.boundaryConditions.windSpeed}
                  onChange={(e) => handleInputChange('boundaryConditions', 'windSpeed', Number(e.target.value))}
                  className="w-full h-11 px-4 rounded-lg bg-slate-900/50 border border-slate-700/50 text-white focus:outline-none focus:border-cyan-500/50 focus:ring-2 focus:ring-cyan-500/20 transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  风向 (°)
                </label>
                <input
                  type="number"
                  value={formData.boundaryConditions.windDirection}
                  onChange={(e) => handleInputChange('boundaryConditions', 'windDirection', Number(e.target.value))}
                  className="w-full h-11 px-4 rounded-lg bg-slate-900/50 border border-slate-700/50 text-white focus:outline-none focus:border-cyan-500/50 focus:ring-2 focus:ring-cyan-500/20 transition-all"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                上传边界条件文件
              </label>
              <label className="flex items-center justify-center gap-3 h-32 border-2 border-dashed border-slate-600 rounded-xl cursor-pointer hover:border-cyan-500/50 hover:bg-cyan-500/5 transition-colors group">
                <Upload className="w-8 h-8 text-slate-500 group-hover:text-cyan-400 transition-colors" />
                <div>
                  <p className="text-slate-400 text-sm">点击或拖拽文件到此处上传</p>
                  <p className="text-slate-500 text-xs mt-1">支持 .txt, .dat, .nc 格式</p>
                </div>
                <input 
                  type="file" 
                  className="hidden" 
                  onChange={handleFileUpload}
                  accept=".txt,.dat,.nc"
                />
              </label>
            </div>
          </motion.div>
        );

      case 2:
        return (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  含沙量 (kg/m³)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.sedimentParams.sedimentConcentration}
                  onChange={(e) => handleInputChange('sedimentParams', 'sedimentConcentration', Number(e.target.value))}
                  className="w-full h-11 px-4 rounded-lg bg-slate-900/50 border border-slate-700/50 text-white focus:outline-none focus:border-cyan-500/50 focus:ring-2 focus:ring-cyan-500/20 transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  中值粒径 (mm)
                </label>
                <input
                  type="number"
                  step="0.001"
                  value={formData.sedimentParams.medianGrainSize}
                  onChange={(e) => handleInputChange('sedimentParams', 'medianGrainSize', Number(e.target.value))}
                  className="w-full h-11 px-4 rounded-lg bg-slate-900/50 border border-slate-700/50 text-white focus:outline-none focus:border-cyan-500/50 focus:ring-2 focus:ring-cyan-500/20 transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  沉降速度 (m/s)
                </label>
                <input
                  type="number"
                  step="0.0001"
                  value={formData.sedimentParams.settlingVelocity}
                  onChange={(e) => handleInputChange('sedimentParams', 'settlingVelocity', Number(e.target.value))}
                  className="w-full h-11 px-4 rounded-lg bg-slate-900/50 border border-slate-700/50 text-white focus:outline-none focus:border-cyan-500/50 focus:ring-2 focus:ring-cyan-500/20 transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  侵蚀系数
                </label>
                <input
                  type="number"
                  step="0.0001"
                  value={formData.sedimentParams.erosionCoefficient}
                  onChange={(e) => handleInputChange('sedimentParams', 'erosionCoefficient', Number(e.target.value))}
                  className="w-full h-11 px-4 rounded-lg bg-slate-900/50 border border-slate-700/50 text-white focus:outline-none focus:border-cyan-500/50 focus:ring-2 focus:ring-cyan-500/20 transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  沉积系数
                </label>
                <input
                  type="number"
                  step="0.0001"
                  value={formData.sedimentParams.depositionCoefficient}
                  onChange={(e) => handleInputChange('sedimentParams', 'depositionCoefficient', Number(e.target.value))}
                  className="w-full h-11 px-4 rounded-lg bg-slate-900/50 border border-slate-700/50 text-white focus:outline-none focus:border-cyan-500/50 focus:ring-2 focus:ring-cyan-500/20 transition-all"
                />
              </div>
            </div>
          </motion.div>
        );

      case 3:
        return (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  网格尺寸
                </label>
                <select
                  value={formData.gridConfig.gridSize}
                  onChange={(e) => handleInputChange('gridConfig', 'gridSize', e.target.value)}
                  className="w-full h-11 px-4 rounded-lg bg-slate-900/50 border border-slate-700/50 text-white focus:outline-none focus:border-cyan-500/50 focus:ring-2 focus:ring-cyan-500/20 transition-all appearance-none"
                >
                  <option value="coarse">粗网格 (快速计算)</option>
                  <option value="medium">中等网格 (平衡)</option>
                  <option value="fine">细网格 (高精度)</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  分辨率 (m)
                </label>
                <input
                  type="number"
                  value={formData.gridConfig.resolution}
                  onChange={(e) => handleInputChange('gridConfig', 'resolution', Number(e.target.value))}
                  className="w-full h-11 px-4 rounded-lg bg-slate-900/50 border border-slate-700/50 text-white focus:outline-none focus:border-cyan-500/50 focus:ring-2 focus:ring-cyan-500/20 transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  边界层数
                </label>
                <input
                  type="number"
                  value={formData.gridConfig.boundaryLayers}
                  onChange={(e) => handleInputChange('gridConfig', 'boundaryLayers', Number(e.target.value))}
                  className="w-full h-11 px-4 rounded-lg bg-slate-900/50 border border-slate-700/50 text-white focus:outline-none focus:border-cyan-500/50 focus:ring-2 focus:ring-cyan-500/20 transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  计算时长 (h)
                </label>
                <input
                  type="number"
                  value={formData.hydroConfig.calculationDuration}
                  onChange={(e) => handleInputChange('hydroConfig', 'calculationDuration', Number(e.target.value))}
                  className="w-full h-11 px-4 rounded-lg bg-slate-900/50 border border-slate-700/50 text-white focus:outline-none focus:border-cyan-500/50 focus:ring-2 focus:ring-cyan-500/20 transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  时间步长 (s)
                </label>
                <input
                  type="number"
                  value={formData.hydroConfig.timeStep}
                  onChange={(e) => handleInputChange('hydroConfig', 'timeStep', Number(e.target.value))}
                  className="w-full h-11 px-4 rounded-lg bg-slate-900/50 border border-slate-700/50 text-white focus:outline-none focus:border-cyan-500/50 focus:ring-2 focus:ring-cyan-500/20 transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  湍流模型
                </label>
                <select
                  value={formData.hydroConfig.turbulenceModel}
                  onChange={(e) => handleInputChange('hydroConfig', 'turbulenceModel', e.target.value)}
                  className="w-full h-11 px-4 rounded-lg bg-slate-900/50 border border-slate-700/50 text-white focus:outline-none focus:border-cyan-500/50 focus:ring-2 focus:ring-cyan-500/20 transition-all appearance-none"
                >
                  <option value="k-epsilon">k-ε 模型</option>
                  <option value="k-omega">k-ω 模型</option>
                  <option value="smagorinsky">Smagorinsky 模型</option>
                </select>
              </div>
            </div>
          </motion.div>
        );

      case 4:
        return (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            <div className="bg-slate-900/50 rounded-xl p-5 border border-slate-700/50">
              <h4 className="text-white font-medium mb-4 flex items-center gap-2">
                <FileText className="w-5 h-5 text-cyan-400" />
                基本信息
              </h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <span className="text-slate-500">任务名称</span>
                  <p className="text-white mt-1">{formData.name || '-'}</p>
                </div>
                <div>
                  <span className="text-slate-500">河口</span>
                  <p className="text-white mt-1">{formData.estuaryName}</p>
                </div>
                <div>
                  <span className="text-slate-500">优先级</span>
                  <p className="text-white mt-1">
                    {PRIORITY_OPTIONS.find(p => p.value === formData.priority)?.label}
                  </p>
                </div>
                <div>
                  <span className="text-slate-500">潮型</span>
                  <p className="text-white mt-1">
                    {TIDAL_TYPES.find(t => t.value === formData.boundaryConditions.tidalType)?.label}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-slate-900/50 rounded-xl p-5 border border-slate-700/50">
              <h4 className="text-white font-medium mb-4 flex items-center gap-2">
                <Droplets className="w-5 h-5 text-cyan-400" />
                边界条件
              </h4>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                <div>
                  <span className="text-slate-500">上游流量</span>
                  <p className="text-white mt-1">{formData.boundaryConditions.upstreamFlow} m³/s</p>
                </div>
                <div>
                  <span className="text-slate-500">潮差</span>
                  <p className="text-white mt-1">{formData.boundaryConditions.tidalRange} m</p>
                </div>
                <div>
                  <span className="text-slate-500">海平面</span>
                  <p className="text-white mt-1">{formData.boundaryConditions.seaLevel} m</p>
                </div>
                <div>
                  <span className="text-slate-500">风速</span>
                  <p className="text-white mt-1">{formData.boundaryConditions.windSpeed} m/s</p>
                </div>
                <div>
                  <span className="text-slate-500">风向</span>
                  <p className="text-white mt-1">{formData.boundaryConditions.windDirection}°</p>
                </div>
              </div>
            </div>

            <div className="bg-slate-900/50 rounded-xl p-5 border border-slate-700/50">
              <h4 className="text-white font-medium mb-4 flex items-center gap-2">
                <Layers className="w-5 h-5 text-cyan-400" />
                泥沙参数
              </h4>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                <div>
                  <span className="text-slate-500">含沙量</span>
                  <p className="text-white mt-1">{formData.sedimentParams.sedimentConcentration} kg/m³</p>
                </div>
                <div>
                  <span className="text-slate-500">中值粒径</span>
                  <p className="text-white mt-1">{formData.sedimentParams.medianGrainSize} mm</p>
                </div>
                <div>
                  <span className="text-slate-500">沉降速度</span>
                  <p className="text-white mt-1">{formData.sedimentParams.settlingVelocity} m/s</p>
                </div>
                <div>
                  <span className="text-slate-500">侵蚀系数</span>
                  <p className="text-white mt-1">{formData.sedimentParams.erosionCoefficient}</p>
                </div>
                <div>
                  <span className="text-slate-500">沉积系数</span>
                  <p className="text-white mt-1">{formData.sedimentParams.depositionCoefficient}</p>
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3 p-4 bg-cyan-500/10 border border-cyan-500/30 rounded-xl">
              <Info className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-cyan-200">
                提交后系统将自动进行参数校验并开始计算。计算过程中您可以在监控页面查看实时进度和结果。
              </div>
            </div>
          </motion.div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center gap-4 mb-6">
        <button
          onClick={() => navigate('/tasks')}
          className="p-2 rounded-lg bg-slate-800/50 text-slate-400 hover:text-white hover:bg-slate-700/50 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-white">新建任务</h1>
          <p className="text-slate-400 text-sm mt-1">配置参数后提交计算任务</p>
        </div>
      </div>

      <div className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-slate-700/50 rounded-2xl backdrop-blur-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-700/50 bg-slate-900/30">
          <div className="flex items-center justify-between">
            {steps.map((step, index) => (
              <div key={step.id} className="flex items-center flex-1">
                <div className="flex items-center gap-3">
                  <div 
                    className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
                      index < currentStep 
                        ? 'bg-emerald-500/20 text-emerald-400' 
                        : index === currentStep 
                          ? 'bg-cyan-500/20 text-cyan-400 ring-2 ring-cyan-500/50' 
                          : 'bg-slate-700/50 text-slate-500'
                    }`}
                  >
                    {index < currentStep ? (
                      <Check className="w-5 h-5" />
                    ) : (
                      <step.icon className="w-5 h-5" />
                    )}
                  </div>
                  <div className="hidden sm:block">
                    <p className={`text-sm font-medium ${
                      index <= currentStep ? 'text-white' : 'text-slate-500'
                    }`}>
                      {step.label}
                    </p>
                    <p className="text-xs text-slate-500">步骤 {index + 1}/{steps.length}</p>
                  </div>
                </div>
                {index < steps.length - 1 && (
                  <div className={`flex-1 h-0.5 mx-4 ${
                    index < currentStep ? 'bg-emerald-500/50' : 'bg-slate-700'
                  }`} />
                )}
              </div>
            ))}
          </div>
        </div>

        {errors.length > 0 && (
          <div className="mx-6 mt-4">
            <div className="flex items-start gap-3 p-4 bg-red-500/10 border border-red-500/30 rounded-xl">
              <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-red-300 text-sm font-medium">请修正以下错误：</p>
                <ul className="text-red-400 text-sm mt-1 space-y-1">
                  {errors.map((err, i) => (
                    <li key={i}>• {err}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        <div className="p-6">
          {renderStepContent()}
        </div>

        <div className="px-6 py-4 border-t border-slate-700/50 flex items-center justify-between">
          <button
            onClick={handlePrev}
            disabled={currentStep === 0}
            className="px-5 py-2.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700/50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            上一步
          </button>
          {currentStep < steps.length - 1 ? (
            <button
              onClick={handleNext}
              className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-medium shadow-lg shadow-cyan-500/30 hover:shadow-cyan-500/50 transition-all"
            >
              下一步
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="flex items-center gap-2 px-6 py-2.5 rounded-lg bg-gradient-to-r from-emerald-500 to-cyan-600 text-white font-medium shadow-lg shadow-emerald-500/30 hover:shadow-emerald-500/50 transition-all disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  提交中...
                </>
              ) : (
                <>
                  <Check className="w-4 h-4" />
                  提交任务
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
