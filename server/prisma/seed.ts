import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  // Create a default admin user
  const hashedPassword = await bcrypt.hash('123456', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      email: 'admin@example.com',
      password: hashedPassword,
      nickname: '管理员',
    },
  });

  // Seed 10 Beijing basketball courts
  const courts = [
    {
      name: '东单体育中心篮球场',
      address: '东城区东单北大街1号',
      latitude: 39.915,
      longitude: 116.420,
      description: '北京市区内知名的室外篮球场，交通便利，场地条件良好。',
      facilities: '灯光、塑胶地板',
      createdBy: admin.id,
    },
    {
      name: '五棵松篮球公园',
      address: '海淀区复兴路69号',
      latitude: 39.908,
      longitude: 116.274,
      description: '专业级篮球场地，拥有室内和室外场馆，经常举办比赛。',
      facilities: '灯光、塑胶地板、室内',
      createdBy: admin.id,
    },
    {
      name: '奥体中心篮球场',
      address: '朝阳区安定路1号',
      latitude: 39.987,
      longitude: 116.396,
      description: '奥林匹克体育中心内篮球场，免费开放，场地宽敞。',
      facilities: '灯光、塑胶地板、免费',
      createdBy: admin.id,
    },
    {
      name: '方庄体育公园篮球场',
      address: '丰台区方庄路',
      latitude: 39.865,
      longitude: 116.423,
      description: '社区免费篮球场，适合周边居民日常打球。',
      facilities: '免费、水泥地',
      createdBy: admin.id,
    },
    {
      name: '朝阳公园篮球场',
      address: '朝阳区朝阳公园南路1号',
      latitude: 39.945,
      longitude: 116.476,
      description: '朝阳公园内的免费篮球场，环境优美，设施完善。',
      facilities: '免费、塑胶地板、灯光',
      createdBy: admin.id,
    },
    {
      name: '北京工业大学篮球场',
      address: '朝阳区平乐园100号',
      latitude: 39.874,
      longitude: 116.486,
      description: '北工大校园篮球场，塑胶场地，有篮网，夜间有灯光。',
      facilities: '塑胶地板、灯光、有篮网',
      createdBy: admin.id,
    },
    {
      name: '紫竹院公园篮球场',
      address: '海淀区中关村南大街35号',
      latitude: 39.941,
      longitude: 116.323,
      description: '紫竹院公园内免费篮球场，环境清幽，适合休闲打球。',
      facilities: '免费、水泥地',
      createdBy: admin.id,
    },
    {
      name: '地坛公园篮球场',
      address: '东城区安定门外大街',
      latitude: 39.952,
      longitude: 116.414,
      description: '地坛公园内篮球场，免费开放，夜间有灯光设施。',
      facilities: '免费、水泥地、灯光',
      createdBy: admin.id,
    },
    {
      name: '首都体育学院篮球场',
      address: '海淀区北三环西路11号',
      latitude: 39.964,
      longitude: 116.346,
      description: '首体院篮球场，塑胶地板，有室内场馆，设施专业。',
      facilities: '塑胶地板、室内',
      createdBy: admin.id,
    },
    {
      name: '回龙观体育公园篮球场',
      address: '昌平区回龙观西大街',
      latitude: 40.070,
      longitude: 116.330,
      description: '回龙观体育公园内免费篮球场，塑胶地板，有灯光和篮网。',
      facilities: '免费、塑胶地板、灯光、有篮网',
      createdBy: admin.id,
    },
  ];

  for (const court of courts) {
    await prisma.court.create({ data: court });
  }

  console.log('Seed data created successfully!');
  console.log(`- Admin user: admin@example.com / 123456`);
  console.log(`- Created ${courts.length} basketball courts`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
