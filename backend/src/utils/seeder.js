const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/User');
const Rank = require('../models/Rank');
const Mission = require('../models/Mission');
const Achievement = require('../models/Achievement');
const Notification = require('../models/Notification');
const connectDB = require('../config/db');

dotenv.config();

const ranksData = [
  { name: 'Iniciado',    order: 10, pointsRequired: 0,    color: '#6b7280', description: 'El comienzo de tu camino. Todo gran viaje empieza aquí.',                 emblem: '/uploads/emblems/rank-10.png' },
  { name: 'Aprendiz',   order: 9,  pointsRequired: 100,  color: '#3b82f6', description: 'Dando tus primeros pasos. La curiosidad te impulsa.',                       emblem: '/uploads/emblems/rank-9.png'  },
  { name: 'Explorador', order: 8,  pointsRequired: 250,  color: '#06b6d4', description: 'Explorando nuevos territorios. Tu potencial emerge.',                       emblem: '/uploads/emblems/rank-8.png'  },
  { name: 'Guerrero',   order: 7,  pointsRequired: 470,  color: '#10b981', description: 'Enfrentando desafíos sin dudar. La determinación te define.',               emblem: '/uploads/emblems/rank-7.png'  },
  { name: 'Veterano',   order: 6,  pointsRequired: 770,  color: '#84cc16', description: 'Experiencia forjada en el esfuerzo diario. Los demás te miran.',            emblem: '/uploads/emblems/rank-6.png'  },
  { name: 'Élite',      order: 5,  pointsRequired: 1150, color: '#f59e0b', description: 'Rendimiento superior al promedio. Llevas la disciplina en la sangre.',      emblem: '/uploads/emblems/rank-5.png'  },
  { name: 'Maestro',    order: 4,  pointsRequired: 1620, color: '#f97316', description: 'Has dominado lo que otros consideran difícil. Tu constancia es legendaria.',emblem: '/uploads/emblems/rank-4.png'  },
  { name: 'Campeón',    order: 3,  pointsRequired: 2180, color: '#ef4444', description: 'Entre los mejores. Tu nombre se pronuncia con respeto.',                    emblem: '/uploads/emblems/rank-3.png'  },
  { name: 'Leyenda',    order: 2,  pointsRequired: 2820, color: '#a855f7', description: 'Pocos llegan aquí. Tu historia inspira a los demás.',                       emblem: '/uploads/emblems/rank-2.png'  },
  { name: 'Supremo',    order: 1,  pointsRequired: 3550, color: '#ec4899', description: 'La cima absoluta. Eres el estándar de la excelencia.',                      emblem: '/uploads/emblems/rank-1.png'  },
  // Rango exclusivo — no alcanzable por puntos, solo asignable manualmente
  {
    name: 'Monarca de las Sombras',
    order: 0,
    pointsRequired: 999999,
    color: '#7c3aed',
    description: 'El rango supremo absoluto. Un único ser domina las sombras.',
    emblem: '/uploads/emblems/monarca.png',
    exclusive: true
  }
];

const seedData = async () => {
  try {
    await connectDB();

    console.log('🗑️  Limpiando base de datos...');
    await User.deleteMany();
    await Rank.deleteMany();
    await Mission.deleteMany();
    await Achievement.deleteMany();
    await Notification.deleteMany();

    console.log('🏆 Creando 10 Rangos + Monarca de las Sombras...');
    const ranks = await Rank.insertMany(ranksData);
    const rankByOrder = {};
    ranks.forEach((r) => { rankByOrder[r.order] = r; });

    console.log('👑 Creando Super Admin — DalvinMD (Monarca de las Sombras)...');
    await User.create({
      username: 'DalvinMD',
      password: '172008',
      displayName: 'DalvinMD',
      role: 'superadmin',
      rank: rankByOrder[0]._id, // Monarca de las Sombras
      points: 999999
    });

    console.log('🎯 Creando misiones iniciales...');
    await Mission.insertMany([
      { title: 'Completar perfil',   description: 'Personaliza tu nombre visible y sube una foto de perfil',          points: 25,  category: 'diaria'   },
      { title: 'Revisión diaria',    description: 'Revisa tus misiones pendientes y planifica el día',                points: 25,  category: 'diaria'   },
      { title: 'Objetivo del día',   description: 'Completa la tarea principal del día sin postergaciones',           points: 25,  category: 'diaria'   },
      { title: 'Semana productiva',  description: 'Completa al menos 5 misiones diarias en la semana',                points: 75,  category: 'semanal'  },
      { title: 'Revisión semanal',   description: 'Analiza tu progreso de la semana y ajusta objetivos',              points: 75,  category: 'semanal'  },
      { title: 'Primer mes',         description: 'Mantén actividad constante durante 30 días',                       points: 150, category: 'especial' },
      { title: 'Imparable',          description: 'Alcanza 500 puntos totales',                                        points: 150, category: 'especial' }
    ]);

    console.log('🥇 Creando logros iniciales...');
    await Achievement.insertMany([
      { name: 'Primer Paso',      description: 'Completaste tu primera misión',             pointsBonus: 0,   condition: 'Completa 1 misión'         },
      { name: 'Racha de Fuego',   description: '5 misiones diarias completadas',            pointsBonus: 50,  condition: 'Completa 5 misiones diarias' },
      { name: 'En Ascenso',       description: 'Subiste de rango por primera vez',          pointsBonus: 25,  condition: 'Alcanza Rango 9 o superior'  },
      { name: 'Élite de Élites',  description: 'Alcanzaste el Rango Élite o superior',     pointsBonus: 100, condition: 'Alcanza Rango 5 o superior'  },
      { name: 'Leyenda Viviente', description: 'Alcanzaste el Rango Supremo',              pointsBonus: 200, condition: 'Alcanza Rango 1 — Supremo'   }
    ]);

    console.log('\n✅ Base de datos lista!\n');
    console.log('📊 Distribución de rangos:');
    ranksData
      .filter(r => r.order > 0)
      .sort((a, b) => b.order - a.order)
      .forEach((r) => {
        const bar = '█'.repeat(Math.ceil(r.pointsRequired / 100));
        console.log(`  Rango ${String(r.order).padStart(2)} — ${r.name.padEnd(14)} ${String(r.pointsRequired).padStart(5)} pts  ${bar}`);
      });
    console.log(`  Rango  0 — Monarca de las Sombras  (EXCLUSIVO - Solo DalvinMD)`);
    console.log('\n🔑 Super Admin: usuario=DalvinMD | pass=172008');
    process.exit();
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
};

seedData();
