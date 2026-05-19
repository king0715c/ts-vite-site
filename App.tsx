import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import {
  Alert,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';

type VoiceOption = 'x6_lingfeiyi_pro' | 'x6_lingxiaoxuan_pro';

/** 旧版缓存里的音色 id 映射到当前模型 */
const migrateVoiceType = (raw: unknown): VoiceOption => {
  if (raw === 'x6_lingfeiyi_pro' || raw === 'x6_lingxiaoxuan_pro') {
    return raw;
  }
  if (raw === 'x5_lingxiaotang_flow') {
    return 'x6_lingxiaoxuan_pro';
  }
  return 'x6_lingxiaoxuan_pro';
};
type ApiResponse = { success: boolean; error?: string };
type LocalConfig = {
  edgeServerBaseUrl: string;
  modelName: string;
  baseURL: string;
  apiKey: string;
  maxReactRounds: number;
  maxCropThreshold: string;
  cropKeepRounds: number;
  voiceType: VoiceOption;
  speechRate: number;
  volume: number;
  pitch: number;
  speechRecognitionEnabled: boolean;
  agentModeEnabled: boolean;
};

const DEFAULT_EDGE_SERVER_BASE_URL = process.env.EXPO_PUBLIC_EDGE_SERVER_BASE_URL?.trim() ?? '';
const API_PREFIX = '/api/v1';
const LOCAL_CONFIG_KEY = 'agent_config_v1';

const parseServerAddress = (rawValue: string) => {
  const raw = rawValue.trim();
  if (!raw) {
    return { ip: '', port: '' };
  }

  try {
    const normalized = raw.startsWith('http://') || raw.startsWith('https://') ? raw : `http://${raw}`;
    const url = new URL(normalized);
    return { ip: url.hostname, port: url.port || '50053' };
  } catch {
    const matched = raw.match(/^([^:/]+):(\d+)$/);
    if (matched) {
      return { ip: matched[1], port: matched[2] };
    }
    return { ip: '', port: '' };
  }
};

export default function App() {
  const initialServerAddress = parseServerAddress(DEFAULT_EDGE_SERVER_BASE_URL);
  const [edgeServerIp, setEdgeServerIp] = useState(initialServerAddress.ip);
  const [edgeServerPort, setEdgeServerPort] = useState(initialServerAddress.port || '50053');
  const [backendConnected, setBackendConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [modelName, setModelName] = useState('');
  const [baseURL, setBaseURL] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [apiKeyVisible, setApiKeyVisible] = useState(false);

  const [maxReactRounds, setMaxReactRounds] = useState(20);
  const [maxCropThreshold, setMaxCropThreshold] = useState('20000');
  const [cropKeepRounds, setCropKeepRounds] = useState(5);

  const [voiceType, setVoiceType] = useState<VoiceOption>('x6_lingxiaoxuan_pro');
  const [voiceDropdownOpen, setVoiceDropdownOpen] = useState(false);
  const [speechRate, setSpeechRate] = useState(50);
  const [volume, setVolume] = useState(50);
  const [pitch, setPitch] = useState(50);

  const [speechRecognitionEnabled, setSpeechRecognitionEnabled] = useState(false);
  const [agentModeEnabled, setAgentModeEnabled] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const clampToRange = (value: number, min = 0, max = 100) => {
    return Math.min(max, Math.max(min, value));
  };

  const updateStepperValue = (
    current: number,
    setter: (next: number) => void,
    delta: number,
    min = 0,
    max = 100,
  ) => {
    setter(clampToRange(current + delta, min, max));
  };

  const setStepperFromInput = (
    text: string,
    setter: (next: number) => void,
    min = 0,
    max = 100,
  ) => {
    if (text.trim() === '') {
      setter(min);
      return;
    }
    const onlyDigits = text.replace(/[^0-9]/g, '');
    const parsed = Number(onlyDigits || '0');
    setter(clampToRange(parsed, min, max));
  };

  const sanitizeNumberInput = (text: string) => {
    const onlyDigits = text.replace(/[^0-9]/g, '');
    setMaxCropThreshold(onlyDigits);
  };

  const selectedVoiceLabel = voiceType === 'x6_lingxiaoxuan_pro' ? '女声' : '男声';

  useEffect(() => {
    const loadLocalConfig = async () => {
      try {
        const saved = await AsyncStorage.getItem(LOCAL_CONFIG_KEY);
        if (!saved) {
          return;
        }
        const localConfig = JSON.parse(saved) as LocalConfig;
        const savedServerAddress = parseServerAddress(
          localConfig.edgeServerBaseUrl ?? DEFAULT_EDGE_SERVER_BASE_URL,
        );
        setEdgeServerIp(savedServerAddress.ip);
        setEdgeServerPort(savedServerAddress.port || '50053');
        setModelName(localConfig.modelName ?? '');
        setBaseURL(localConfig.baseURL ?? '');
        setApiKey(localConfig.apiKey ?? '');
        setMaxReactRounds(localConfig.maxReactRounds ?? 20);
        setMaxCropThreshold(localConfig.maxCropThreshold ?? '20000');
        setCropKeepRounds(localConfig.cropKeepRounds ?? 5);
        setVoiceType(migrateVoiceType(localConfig.voiceType));
        setSpeechRate(localConfig.speechRate ?? 50);
        setVolume(localConfig.volume ?? 50);
        setPitch(localConfig.pitch ?? 50);
        setSpeechRecognitionEnabled(localConfig.speechRecognitionEnabled ?? false);
        setAgentModeEnabled(localConfig.agentModeEnabled ?? true);
      } catch {
        // Ignore malformed cache and keep defaults.
      }
    };
    void loadLocalConfig();
  }, []);

  const normalizedServerIp = edgeServerIp.trim();
  const normalizedServerPort = edgeServerPort.trim();
  const normalizedServerBaseUrl =
    normalizedServerIp && normalizedServerPort
      ? `http://${normalizedServerIp}:${normalizedServerPort}`
      : '';

  const validateServerAddress = (ip: string, port: string) => {
    if (!ip) {
      return '请先填写后端IP';
    }
    if (ip.includes('://')) {
      return 'IP输入框只填写IP或主机名，不要填写 http://';
    }
    if (!port) {
      return '请先填写后端端口';
    }
    if (!/^\d+$/.test(port)) {
      return '端口必须是数字';
    }
    const numericPort = Number(port);
    if (numericPort < 1 || numericPort > 65535) {
      return '端口范围必须在 1-65535';
    }
    return null;
  };

  const connectBackend = async () => {
    const validationError = validateServerAddress(normalizedServerIp, normalizedServerPort);
    if (validationError) {
      Alert.alert('提示', validationError);
      return;
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);
    try {
      setIsConnecting(true);
      const response = await fetch(`${normalizedServerBaseUrl}${API_PREFIX}`, {
        method: 'GET',
        signal: controller.signal,
      });
      if (response.status >= 200) {
        setBackendConnected(true);
        Alert.alert('连接成功', `已连接到 ${normalizedServerBaseUrl}`);
      }
    } catch (error) {
      setBackendConnected(false);
      const reason = error instanceof Error ? error.message : '未知错误';
      Alert.alert(
        '连接失败',
        `目标地址：${normalizedServerBaseUrl}\n原因：${reason}\n请检查IP、端口、网络、防火墙，以及Android是否允许HTTP明文流量。`,
      );
    } finally {
      clearTimeout(timeoutId);
      setIsConnecting(false);
    }
  };

  const postJson = async (path: string, payload: object) => {
    if (!backendConnected) {
      throw new Error('后端未连接，请先在顶部填写地址并点击连接。');
    }
    if (!normalizedServerBaseUrl) {
      throw new Error('未配置后端连接信息，请先填写IP和端口并连接。');
    }
    const response = await fetch(`${normalizedServerBaseUrl}${API_PREFIX}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = (await response.json()) as ApiResponse;
    if (!response.ok || !data.success) {
      throw new Error(data.error || `请求失败: ${path}`);
    }
  };

  const updateModelConfig = async () => {
    await postJson('/model/config', {
      model: modelName.trim(),
      base_url: baseURL.trim(),
      api_key: apiKey.trim(),
      max_react_rounds: maxReactRounds,
      context_trim_token_threshold: Number(maxCropThreshold || '0'),
      context_keep_recent_rounds: cropKeepRounds,
    });
  };

  const updateVoiceConfig = async () => {
    await postJson('/voice/config', {
      name: voiceType,
      speed: speechRate,
      volume,
      pitch,
    });
  };

  const updateMicrophone = async () => {
    await postJson('/microphone', { enabled: speechRecognitionEnabled });
  };

  const updateAgentMode = async () => {
    await postJson('/agent-mode', { enabled: agentModeEnabled });
  };

  const onSave = async () => {
    if (!modelName.trim() || !baseURL.trim() || !apiKey.trim()) {
      Alert.alert('提示', '请先完整填写模型名、baseURL、apikey');
      return;
    }

    try {
      setIsSaving(true);
      const localConfig: LocalConfig = {
        edgeServerBaseUrl: normalizedServerBaseUrl,
        modelName,
        baseURL,
        apiKey,
        maxReactRounds,
        maxCropThreshold,
        cropKeepRounds,
        voiceType,
        speechRate,
        volume,
        pitch,
        speechRecognitionEnabled,
        agentModeEnabled,
      };
      await AsyncStorage.setItem(LOCAL_CONFIG_KEY, JSON.stringify(localConfig));
      await updateModelConfig();
      await updateVoiceConfig();
      await updateMicrophone();
      await updateAgentMode();
      Alert.alert('成功', '全部配置已提交');
    } catch (error) {
      const message = error instanceof Error ? error.message : '未知错误';
      Alert.alert('保存失败', message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.pageTitle}>配置面板</Text>

        <Text style={styles.sectionTitle}>后端连接</Text>
        <FieldLabel label="后端IP" />
        <View style={styles.serverRow}>
          <TextInput
            style={[styles.input, styles.serverIpInput]}
            value={edgeServerIp}
            onChangeText={(text) => {
              setEdgeServerIp(text);
              setBackendConnected(false);
            }}
            placeholder="例如：192.168.1.100"
            autoCapitalize="none"
            autoCorrect={false}
          />
          <TextInput
            style={[styles.input, styles.serverPortInput]}
            value={edgeServerPort}
            onChangeText={(text) => {
              const onlyDigits = text.replace(/[^0-9]/g, '');
              setEdgeServerPort(onlyDigits);
              setBackendConnected(false);
            }}
            placeholder="端口"
            keyboardType="number-pad"
            autoCorrect={false}
          />
        </View>
        <Pressable
          style={[styles.connectButton, isConnecting ? styles.connectButtonDisabled : null]}
          onPress={connectBackend}
          disabled={isConnecting}
        >
          <Text style={styles.connectButtonText}>
            {isConnecting ? '连接中...' : backendConnected ? '已连接（重新连接）' : '连接后端'}
          </Text>
        </Pressable>
        <Text style={styles.hint}>请先连接后端，连接成功后才可编辑下方配置。</Text>

        <View
          style={[styles.configSection, !backendConnected ? styles.configSectionDisabled : null]}
          pointerEvents={backendConnected ? 'auto' : 'none'}
        >
        <Text style={styles.sectionTitle}>大模型配置</Text>

        <FieldLabel label="模型名" />
        <TextInput
          style={styles.input}
          value={modelName}
          onChangeText={setModelName}
          placeholder="请输入模型名"
        />

        <FieldLabel label="baseURL" />
        <TextInput
          style={styles.input}
          value={baseURL}
          onChangeText={setBaseURL}
          placeholder="请输入 baseURL"
          autoCapitalize="none"
        />

        <FieldLabel label="apikey" />
        <View style={styles.passwordRow}>
          <TextInput
            style={[styles.input, styles.passwordInput]}
            value={apiKey}
            onChangeText={setApiKey}
            placeholder="请输入 apikey"
            secureTextEntry={!apiKeyVisible}
            autoCapitalize="none"
          />
          <Pressable
            style={styles.eyeButton}
            onPress={() => setApiKeyVisible((v) => !v)}
          >
            <Text style={styles.eyeText}>{apiKeyVisible ? '隐藏' : '显示'}</Text>
          </Pressable>
        </View>

        <FieldLabel label="最大React轮次" />
        <NumberStepper
          value={maxReactRounds}
          onMinus={() => updateStepperValue(maxReactRounds, setMaxReactRounds, -1)}
          onPlus={() => updateStepperValue(maxReactRounds, setMaxReactRounds, 1)}
          onInputChange={(text) => setStepperFromInput(text, setMaxReactRounds)}
        />

        <FieldLabel label="最大裁剪触发阈值" />
        <TextInput
          style={styles.input}
          value={maxCropThreshold}
          onChangeText={sanitizeNumberInput}
          placeholder="请输入数字"
          keyboardType="number-pad"
        />

        <FieldLabel label="裁剪后保留的最近轮数" />
        <NumberStepper
          value={cropKeepRounds}
          onMinus={() => updateStepperValue(cropKeepRounds, setCropKeepRounds, -1)}
          onPlus={() => updateStepperValue(cropKeepRounds, setCropKeepRounds, 1)}
          onInputChange={(text) => setStepperFromInput(text, setCropKeepRounds)}
        />

        <Text style={styles.sectionTitle}>语音配置</Text>

        <FieldLabel label="音色" />
        <View style={styles.dropdownWrapper}>
          <Pressable
            style={styles.dropdownHeader}
            onPress={() => setVoiceDropdownOpen((v) => !v)}
          >
            <Text style={styles.dropdownText}>{selectedVoiceLabel}</Text>
            <Text style={styles.dropdownArrow}>{voiceDropdownOpen ? '▲' : '▼'}</Text>
          </Pressable>
          {voiceDropdownOpen ? (
            <View style={styles.dropdownList}>
              <Pressable
                style={styles.dropdownItem}
                onPress={() => {
                  setVoiceType('x6_lingxiaoxuan_pro');
                  setVoiceDropdownOpen(false);
                }}
              >
                <Text style={styles.dropdownItemText}>女声</Text>
              </Pressable>
              <Pressable
                style={styles.dropdownItem}
                onPress={() => {
                  setVoiceType('x6_lingfeiyi_pro');
                  setVoiceDropdownOpen(false);
                }}
              >
                <Text style={styles.dropdownItemText}>男声</Text>
              </Pressable>
            </View>
          ) : null}
        </View>

        <FieldLabel label="语速" />
        <NumberStepper
          value={speechRate}
          onMinus={() => updateStepperValue(speechRate, setSpeechRate, -1)}
          onPlus={() => updateStepperValue(speechRate, setSpeechRate, 1)}
          onInputChange={(text) => setStepperFromInput(text, setSpeechRate)}
        />
        <Text style={styles.hint}>语速：0对应默认语速的1/2，100对应默认语速的2倍</Text>

        <FieldLabel label="音量" />
        <NumberStepper
          value={volume}
          onMinus={() => updateStepperValue(volume, setVolume, -1)}
          onPlus={() => updateStepperValue(volume, setVolume, 1)}
          onInputChange={(text) => setStepperFromInput(text, setVolume)}
        />
        <Text style={styles.hint}>
          音量：0是静音，1对应默认音量1/2，100对应默认音量的2倍
        </Text>

        <FieldLabel label="语调" />
        <NumberStepper
          value={pitch}
          onMinus={() => updateStepperValue(pitch, setPitch, -1)}
          onPlus={() => updateStepperValue(pitch, setPitch, 1)}
          onInputChange={(text) => setStepperFromInput(text, setPitch)}
        />
        <Text style={styles.hint}>语调：0对应默认语调的1/2，100对应默认语调的2倍</Text>

        <SwitchRow
          label="语音识别开关"
          value={speechRecognitionEnabled}
          onValueChange={setSpeechRecognitionEnabled}
        />

        <SwitchRow
          label="agent模式开关"
          value={agentModeEnabled}
          onValueChange={setAgentModeEnabled}
        />

        <Pressable style={styles.saveButton} onPress={onSave} disabled={isSaving}>
          <Text style={styles.saveButtonText}>{isSaving ? '保存中...' : '保存'}</Text>
        </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function FieldLabel({ label }: { label: string }) {
  return <Text style={styles.label}>{label}</Text>;
}

function NumberStepper({
  value,
  onMinus,
  onPlus,
  onInputChange,
}: {
  value: number;
  onMinus: () => void;
  onPlus: () => void;
  onInputChange: (text: string) => void;
}) {
  return (
    <View style={styles.stepper}>
      <Pressable style={styles.stepperBtn} onPress={onMinus}>
        <Text style={styles.stepperBtnText}>-</Text>
      </Pressable>
      <TextInput
        style={styles.stepperInput}
        value={String(value)}
        onChangeText={onInputChange}
        keyboardType="number-pad"
        textAlign="center"
      />
      <Pressable style={styles.stepperBtn} onPress={onPlus}>
        <Text style={styles.stepperBtnText}>+</Text>
      </Pressable>
    </View>
  );
}

function SwitchRow({
  label,
  value,
  onValueChange,
}: {
  label: string;
  value: boolean;
  onValueChange: (next: boolean) => void;
}) {
  return (
    <View style={styles.switchRow}>
      <Text style={styles.switchLabel}>{label}</Text>
      <Switch value={value} onValueChange={onValueChange} />
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f5f7fa',
  },
  container: {
    padding: 16,
    paddingBottom: 40,
  },
  pageTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1f2a37',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    marginTop: 8,
    marginBottom: 10,
  },
  label: {
    fontSize: 14,
    color: '#374151',
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 10,
    backgroundColor: '#ffffff',
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12,
    color: '#111827',
  },
  passwordRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  serverRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  serverIpInput: {
    flex: 1,
    marginBottom: 0,
  },
  serverPortInput: {
    width: 110,
    marginBottom: 0,
  },
  passwordInput: {
    flex: 1,
    marginBottom: 0,
  },
  eyeButton: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 10,
    backgroundColor: '#ffffff',
    paddingHorizontal: 12,
    justifyContent: 'center',
  },
  eyeText: {
    color: '#2563eb',
    fontWeight: '600',
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 10,
    backgroundColor: '#ffffff',
    padding: 4,
    marginBottom: 12,
  },
  stepperBtn: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: '#e5e7eb',
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepperBtnText: {
    fontSize: 22,
    lineHeight: 24,
    color: '#111827',
  },
  stepperInput: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    minWidth: 56,
    paddingVertical: 0,
  },
  dropdownWrapper: {
    marginBottom: 12,
  },
  dropdownHeader: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 10,
    backgroundColor: '#ffffff',
    paddingHorizontal: 12,
    paddingVertical: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dropdownText: {
    color: '#111827',
    flex: 1,
    marginRight: 8,
  },
  dropdownArrow: {
    color: '#6b7280',
  },
  dropdownList: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 10,
    backgroundColor: '#ffffff',
    marginTop: 6,
    overflow: 'hidden',
  },
  dropdownItem: {
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  dropdownItemText: {
    color: '#111827',
  },
  hint: {
    marginTop: -4,
    marginBottom: 12,
    color: '#6b7280',
    fontSize: 12,
    lineHeight: 18,
  },
  saveButton: {
    marginTop: 6,
    marginBottom: 16,
    backgroundColor: '#2563eb',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 16,
  },
  switchRow: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  switchLabel: {
    color: '#111827',
    fontSize: 14,
  },
  connectButton: {
    marginBottom: 12,
    backgroundColor: '#16a34a',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  connectButtonDisabled: {
    opacity: 0.65,
  },
  connectButtonText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 15,
  },
  configSection: {
    marginTop: 4,
  },
  configSectionDisabled: {
    opacity: 0.45,
  },
});