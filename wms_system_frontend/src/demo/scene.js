// The aliases describe a fictional warehouse scenario over the demo records.
const parks = [
  ['GZ', '广州增城物流园区'], ['ZQ', '肇庆智慧产业园区'],
  ['FS', '佛山仓储基地'], ['JM', '江门仓储基地'],
];
export const headquarters = '华南供应链管理中心';

export function parkName(id) {
  const index = Number(/^F(\d{2})$/.exec(id)?.[1]) - 1;
  if (!Number.isInteger(index) || index < 0) return id === 'ALL' ? '全部授权园区' : id || '—';
  const park = parks[index % parks.length][1];
  return index < parks.length ? park : `${park} · ${Math.floor(index / parks.length) + 1}作业组`;
}

const areas = {
  磨粉生产线: '智能拣选区', 装配生产线: '自动化存储区', 配料生产线: '收货区',
  静滞生产线: '质检区', 包装生产线: '包装区', 成型生产线: '分拣区',
  搅拌生产线: '出库区', 烘焙生产线: '收货区',
};
export const areaName = line => areas[line] || line;

const devices = [
  ['AGV', 'AGV搬运机器人'], ['SHT', '料箱穿梭车'], ['LFT', '货物提升机'],
  ['SRT', '交叉带分拣机'], ['PKG', '自动封箱机'], ['RCK', '自动化立体货架'],
  ['AMR', 'AMR移动机器人'], ['FLT', '电动叉车'], ['SLN', '自动分拣线'],
  ['SCN', '工业扫码器'], ['BLT', '皮带输送机'], ['RLR', '滚筒输送机'],
  ['LBL', '自动贴标机'], ['STR', '自动打包机'], ['PLC', 'PLC控制柜'],
  ['CHG', '自动充电站'], ['PDA', 'PDA手持终端'],
];

function deviceAlias(id) {
  const match = /^(?:AS-)?F(0[1-9]|1[0-2])-00(0[1-9]|[12][0-9]|3[0-6])$/.exec(id);
  if (!match) return;
  const park = Number(match[1]) - 1;
  const sequence = Number(match[2]);
  const [type, name] = devices[sequence >= 25 && sequence <= 30 ? 15 : (sequence - 1) % devices.length];
  const [prefix] = parks[park % parks.length];
  const number = sequence + Math.floor(park / parks.length) * 36;
  return { name, code: `${prefix}-${type}-${String(number).padStart(3, '0')}` };
}

export const deviceName = (id, original) => deviceAlias(id)?.name || original;
export const deviceCode = (id, original = id) => deviceAlias(id)?.code || original;
export const planTitle = plan => deviceAlias(plan.asset_id)
  ? `${deviceName(plan.asset_id)} · ${plan.type}`
  : plan.title;

export function assetSearchTerm(input) {
  const code = input.trim().toUpperCase();
  for (let park = 1; park <= 12; park++) {
    for (let number = 1; number <= 36; number++) {
      const original = `F${String(park).padStart(2, '0')}-${String(number).padStart(4, '0')}`;
      if (deviceCode(original) === code) return original;
    }
  }
  return input;
}
