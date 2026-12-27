(function() {

//#region \0rolldown/runtime.js
	var __defProp = Object.defineProperty;
	var __name = (target, value) => __defProp(target, "name", {
		value,
		configurable: true
	});

//#endregion
//#region src/sim/workers/base.ts
	let FIGHT_LOG_ENABLED = false;
	var FIGHT_LOG = class {
		static #allLogs = [];
		static logRound(attacker, target, damage, attackType, defenseType) {
			this.lastLog.rounds.push({
				attackerId: attacker.Player.ID || attacker.Index,
				targetId: target.Player.ID || target.Index,
				attackerState: attacker.getCurrentStateForLog(),
				targetState: target.getCurrentStateForLog(),
				attackType,
				defenseType,
				attackerHealth: attacker.Health,
				targetHealth: Math.max(0, target.Health),
				attackerEffects: attacker.getCurrentEffectsForLog(),
				targetEffects: target.getCurrentEffectsForLog(),
				attackDamage: damage,
				attackRage: this.currentRage || 1,
				attackTypeSecondary: ATTACK_TYPES_SECONDARY.includes(attackType),
				attackTypeCritical: ATTACK_TYPES_CRITICAL.includes(attackType),
				attackTypeSpecial: ATTACK_TYPES_SPECIAL.includes(attackType)
			});
		}
		static dump() {
			return this.#allLogs;
		}
		static reset() {
			this.#allLogs = [];
		}
		static logInit(playerA, playerB) {
			this.lastLog = {
				fighterA: {
					ID: playerA.Player.ID || playerA.Index,
					Name: playerA.Player.Name,
					Level: playerA.Player.Level,
					TotalHealth: playerA.TotalHealth,
					Health: playerA.Health,
					Strength: { Total: playerA.Player.Strength.Total },
					Dexterity: { Total: playerA.Player.Dexterity.Total },
					Intelligence: { Total: playerA.Player.Intelligence.Total },
					Constitution: { Total: playerA.Player.Constitution.Total },
					Luck: { Total: playerA.Player.Luck.Total },
					Face: playerA.Player.Face,
					Race: playerA.Player.Race,
					Gender: playerA.Player.Gender,
					Class: playerA.Player.Class,
					Items: {
						Wpn1: playerA.Player.Items.Wpn1,
						Wpn2: playerA.Player.Items.Wpn2
					}
				},
				fighterB: {
					ID: playerB.Player.ID || playerB.Index,
					Name: playerB.Player.Name,
					Level: playerB.Player.Level,
					TotalHealth: playerB.TotalHealth,
					Health: playerB.Health,
					Strength: { Total: playerB.Player.Strength.Total },
					Dexterity: { Total: playerB.Player.Dexterity.Total },
					Intelligence: { Total: playerB.Player.Intelligence.Total },
					Constitution: { Total: playerB.Player.Constitution.Total },
					Luck: { Total: playerB.Player.Luck.Total },
					Face: playerB.Player.Face,
					Race: playerB.Player.Race,
					Gender: playerB.Player.Gender,
					Class: playerB.Player.Class,
					Items: {
						Wpn1: playerB.Player.Items.Wpn1,
						Wpn2: playerB.Player.Items.Wpn2
					}
				},
				rounds: []
			};
			this.#allLogs.push(this.lastLog);
		}
		static logRage(currentRage) {
			this.currentRage = currentRage;
		}
	};
	const FLAGS_DEFAULTS = {
		Gladiator15: false,
		MaximumDamageReduction: false,
		NoGladiatorReduction: false,
		NoAttributeReduction: false
	};
	const FLAGS = Object.defineProperties({ ...FLAGS_DEFAULTS }, {
		set: { value: function(flags) {
			for (const [key, val] of Object.entries(flags || {})) this[key] = !!val;
		} },
		log: { value: function(state) {
			FIGHT_LOG_ENABLED = state;
		} }
	});
	const SKIP_TYPE_DEFAULT = 0;
	const SKIP_TYPE_CONTROL = 1;
	const WARRIOR = 1;
	const MAGE = 2;
	const SCOUT = 3;
	const ASSASSIN = 4;
	const BATTLEMAGE = 5;
	const BERSERKER = 6;
	const DEMONHUNTER = 7;
	const DRUID = 8;
	const BARD = 9;
	const NECROMANCER = 10;
	const PALADIN = 11;
	const PLAGUEDOCTOR = 12;
	const BLOODWEAVER = 13;
	const RUNE_FIRE_DAMAGE = 40;
	const RUNE_COLD_DAMAGE = 41;
	const RUNE_LIGHTNING_DAMAGE = 42;
	const RUNE_AUTO_DAMAGE = 999;
	const STATE_DEAD = 0;
	const STATE_ALIVE = 1;
	const FIGHTER_STATE_NORMAL = 0;
	const FIGHTER_STATE_BLOODWEAVER_REVIVED = 1;
	const FIGHTER_STATE_DRUID_HIDDEN = 10;
	const FIGHTER_STATE_DRUID_RAGE = 11;
	const FIGHTER_STATE_PALADIN_DEFENSIVE = 20;
	const FIGHTER_STATE_PALADIN_OFFENSIVE = 21;
	const FIGHTER_STATE_BERSERKER_RAGE = 30;
	const ATTACK_TYPE_NORMAL = 0;
	const ATTACK_TYPE_CRITICAL = 1;
	const ATTACK_TYPE_FIREBALL = 10;
	const ATTACK_TYPE_MINION_SUMMON = 11;
	const ATTACK_TYPE_MINION = 12;
	const ATTACK_TYPE_SWOOP = 13;
	const ATTACK_TYPE_REVIVE = 14;
	const ATTACK_TYPE_MINION_CRITICAL = 15;
	const ATTACK_TYPE_SWOOP_CRITICAL = 16;
	const ATTACK_TYPE_TINCTURE_THROW = 17;
	const ATTACK_TYPE_TINCTURE_THROW_CRITICAL = 18;
	const ATTACK_TYPE_TINCTURE = 19;
	const ATTACK_TYPE_TINCTURE_CRITICAL = 20;
	const ATTACK_TYPE_DAGGER = 21;
	const ATTACK_TYPE_DAGGER_CRITICAL = 22;
	const ATTACK_TYPE_SEAL_OF_DEATH = 23;
	const ATTACK_TYPE_SCYTHE = 24;
	const ATTACK_TYPE_SCYTHE_CRITICAL = 25;
	const ATTACK_TYPE_NORMAL_SECONDARY = 100;
	const ATTACK_TYPE_CRITICAL_SECONDARY = 101;
	const ATTACK_TYPES_SECONDARY = [100, 101];
	const ATTACK_TYPES_CRITICAL = [
		1,
		16,
		101,
		15,
		18,
		20,
		22,
		25
	];
	const ATTACK_TYPES_SPECIAL = [
		11,
		14,
		23
	];
	const DEFENSE_TYPE_NONE = 0;
	const DEFENSE_TYPE_BLOCK = 3;
	const DEFENSE_TYPE_EVADE = 4;
	const DEFENSE_TYPE_MAGIC = 5;
	const DEFENSE_TYPE_BLOCK_HEAL = 6;
	const EFFECT_TYPE_SONG = 1;
	const EFFECT_TYPE_MINION = 2;
	const EFFECT_TYPE_TINCTURE = 3;
	const EFFECT_TYPE_BLOOD_PACT = 4;
	const isSimulatorDebug = typeof window !== "undefined" && new URLSearchParams(window.location.search).has("debug");
	const CONFIG = Object.defineProperties({
		General: {
			CritBase: 2,
			CritGladiatorBonus: .11,
			CritEnchantmentBonus: .05
		},
		Warrior: {
			ID: 1,
			Attribute: "Strength",
			HealthMultiplier: 5,
			WeaponMultiplier: 2,
			DamageMultiplier: 1,
			MaximumDamageReduction: 50,
			MaximumDamageReductionMultiplier: 1,
			SkipChance: .25,
			SkipLimit: 999,
			SkipType: 0,
			SkipVariant: 3,
			UseBlockChance: true
		},
		Mage: {
			ID: 2,
			Attribute: "Intelligence",
			HealthMultiplier: 2,
			WeaponMultiplier: 4.5,
			DamageMultiplier: 1,
			MaximumDamageReduction: 10,
			MaximumDamageReductionMultiplier: 1,
			BypassDamageReduction: true,
			BypassSkipChance: true,
			BypassSpecial: true,
			SkipChance: 0,
			SkipLimit: 999,
			SkipType: 0,
			SkipVariant: 0,
			PaladinDamageMultiplier: 1.5
		},
		Scout: {
			ID: 3,
			Attribute: "Dexterity",
			HealthMultiplier: 4,
			WeaponMultiplier: 2.5,
			DamageMultiplier: 1,
			MaximumDamageReduction: 25,
			MaximumDamageReductionMultiplier: 1,
			SkipChance: .5,
			SkipLimit: 999,
			SkipType: 0,
			SkipVariant: 4
		},
		Assassin: {
			ID: 4,
			Attribute: "Dexterity",
			HealthMultiplier: 4,
			WeaponMultiplier: 2,
			DamageMultiplier: .625,
			MaximumDamageReduction: 25,
			MaximumDamageReductionMultiplier: 1,
			SkipChance: .5,
			SkipLimit: 999,
			SkipType: 0,
			SkipVariant: 4
		},
		Battlemage: {
			ID: 5,
			Attribute: "Strength",
			HealthMultiplier: 5,
			WeaponMultiplier: 2,
			DamageMultiplier: 1,
			MaximumDamageReduction: 10,
			MaximumDamageReductionMultiplier: 5,
			SkipChance: 0,
			SkipLimit: 999,
			SkipType: 0,
			SkipVariant: 0,
			BloodWeaverDamageMultiplier: 1.2
		},
		Berserker: {
			ID: 6,
			Attribute: "Strength",
			HealthMultiplier: 4,
			WeaponMultiplier: 2,
			DamageMultiplier: 1.25,
			MaximumDamageReduction: 50,
			MaximumDamageReductionMultiplier: .5,
			SkipChance: .5,
			SkipLimit: 14,
			SkipType: 1,
			SkipVariant: 0
		},
		DemonHunter: {
			ID: 7,
			Attribute: "Dexterity",
			HealthMultiplier: 4,
			WeaponMultiplier: 2.5,
			DamageMultiplier: 1,
			MaximumDamageReduction: 50,
			MaximumDamageReductionMultiplier: 1,
			SkipChance: 0,
			SkipLimit: 999,
			SkipType: 0,
			SkipVariant: 0,
			ReviveChance: .44,
			ReviveChanceDecay: .11,
			ReviveHealth: .9,
			ReviveHealthMin: .1,
			ReviveHealthDecay: .1,
			ReviveDamage: 1,
			ReviveDamageMin: 0,
			ReviveDamageDecay: 0,
			ReviveMax: 999
		},
		Druid: {
			ID: 8,
			Attribute: "Intelligence",
			HealthMultiplier: 5,
			WeaponMultiplier: 4.5,
			DamageMultiplier: 1 / 3,
			MaximumDamageReduction: 25,
			MaximumDamageReductionMultiplier: 1,
			SkipChance: .35,
			SkipLimit: 999,
			SkipType: 0,
			SkipVariant: 4,
			DemonHunterDamageMultiplier: 1.15,
			MageDamageMultiplier: 4 / 3,
			SwoopChance: .15,
			SwoopChanceMin: 0,
			SwoopChanceMax: .5,
			SwoopChanceDecay: -.05,
			SwoopBonus: .8,
			CriticalSwoopBug: true,
			Rage: {
				SkipChance: 0,
				CriticalChance: .75,
				CriticalChanceBonus: .1,
				CriticalBonus: 4
			}
		},
		Bard: {
			ID: 9,
			Attribute: "Intelligence",
			HealthMultiplier: 2,
			WeaponMultiplier: 4.5,
			DamageMultiplier: 1.125,
			MaximumDamageReduction: 25,
			MaximumDamageReductionMultiplier: 2,
			SkipChance: 0,
			SkipLimit: 999,
			SkipType: 0,
			SkipVariant: 0,
			EffectRounds: 4,
			EffectBaseDuration: [
				3,
				3,
				4
			],
			EffectBaseChance: [
				25,
				50,
				25
			],
			EffectValues: [
				.2,
				.4,
				.6
			],
			CriticalSongBug: true,
			PlagueDoctorDamageBonus: 0,
			PlagueDoctorDamageMultiplier: 1.05
		},
		Necromancer: {
			ID: 10,
			Attribute: "Intelligence",
			HealthMultiplier: 4,
			WeaponMultiplier: 4.5,
			DamageMultiplier: 5 / 9,
			MaximumDamageReduction: 10,
			MaximumDamageReductionMultiplier: 2,
			SkipChance: 0,
			SkipLimit: 999,
			SkipType: 0,
			SkipVariant: 0,
			DemonHunterDamageBonus: .1,
			SummonChance: .5,
			SummonImmediateAttack: true,
			Summons: [
				{
					Duration: 3,
					DamageBonus: .25,
					SkipChance: 0,
					CriticalBonus: 0,
					CriticalChance: .5,
					CriticalChanceBonus: 0,
					ReviveCount: 1,
					ReviveDuration: 1,
					ReviveChance: .5
				},
				{
					Duration: 2,
					DamageBonus: 1,
					SkipChance: 0,
					CriticalBonus: .5,
					CriticalChance: .6,
					CriticalChanceBonus: .1
				},
				{
					Duration: 4,
					DamageBonus: 0,
					SkipChance: .25,
					CriticalBonus: 0,
					CriticalChance: .5,
					CriticalChanceBonus: 0,
					SkipVariant: 3
				}
			]
		},
		Paladin: {
			ID: 11,
			Attribute: "Strength",
			HealthMultiplier: 6,
			WeaponMultiplier: 2,
			DamageMultiplier: .833,
			MaximumDamageReduction: 45,
			MaximumDamageReductionMultiplier: 1,
			SkipChance: 0,
			SkipLimit: 999,
			SkipType: 0,
			SkipVariant: 0,
			MageDamageMultiplier: 1.5,
			AssassinDamageMultiplier: 1,
			DruidDamageMultiplier: 1,
			StanceInitial: 0,
			Stances: [
				{
					Name: "NEUTRAL",
					DamageBonus: 0,
					DamageReductionBonus: 0,
					MaximumDamageReductionBonus: 0,
					SkipChance: .3,
					CriticalBonus: 0,
					CriticalChance: .5,
					CriticalChanceBonus: 0,
					StanceChangeChance: .5,
					SkipVariant: 3
				},
				{
					Name: "DEFENSIVE",
					DamageBonus: -.265,
					DamageReductionBonus: 0,
					MaximumDamageReductionBonus: 0,
					SkipChance: .5,
					CriticalBonus: 0,
					CriticalChance: .5,
					CriticalChanceBonus: 0,
					StanceChangeChance: .5,
					HealMultiplier: .3,
					SkipVariant: 6
				},
				{
					Name: "OFFENSIVE",
					DamageBonus: .42,
					DamageReductionBonus: 0,
					MaximumDamageReductionBonus: -25,
					SkipChance: .25,
					CriticalBonus: 0,
					CriticalChance: .5,
					CriticalChanceBonus: 0,
					StanceChangeChance: .5,
					SkipVariant: 3
				}
			]
		},
		PlagueDoctor: {
			ID: 12,
			Attribute: "Dexterity",
			HealthMultiplier: 4,
			WeaponMultiplier: 2,
			DamageMultiplier: 5 / 4,
			MaximumDamageReduction: 10,
			MaximumDamageReductionMultiplier: 2,
			SkipChance: .2,
			SkipLimit: 999,
			SkipType: 0,
			SkipVariant: 4,
			AssassinDamageBonus: 0,
			BattlemageDamageBonus: 0,
			BattlemageDamageMultiplier: 1,
			DemonHunterDamageBonus: 0,
			DemonHunterDamageMultiplier: 1.065,
			BardDamageBonus: 0,
			BardDamageMultiplier: 1,
			TinctureChance: .5,
			TinctureReviveBug: true,
			TinctureThrow: {
				DamageBonus: -.2,
				SkipChance: .2,
				CriticalBonus: 0,
				CriticalChance: .5,
				CriticalChanceBonus: 0,
				SkipVariant: 4
			},
			TinctureRounds: [
				{
					DamageBonus: -.9,
					SkipChance: .35,
					CriticalBonus: 0,
					CriticalChance: .5,
					CriticalChanceBonus: 0,
					SkipVariant: 4
				},
				{
					DamageBonus: -.55,
					SkipChance: .5,
					CriticalBonus: 0,
					CriticalChance: .5,
					CriticalChanceBonus: 0,
					SkipVariant: 4
				},
				{
					DamageBonus: -.2,
					SkipChance: .65,
					CriticalBonus: 0,
					CriticalChance: .5,
					CriticalChanceBonus: 0,
					SkipVariant: 4
				}
			]
		},
		BloodWeaver: {
			ID: 13,
			Attribute: "Strength",
			HealthMultiplier: 4,
			WeaponMultiplier: 2,
			DamageMultiplier: 1,
			MaximumDamageReduction: 25,
			MaximumDamageReductionMultiplier: 1,
			SkipChance: 0,
			SkipLimit: 999,
			SkipType: 0,
			SkipVariant: 0,
			AssassinDamageMultiplier: 1.1,
			BerserkerDamageMultiplier: 1.1,
			MageDamageMultiplier: 1.25,
			DaggerChance: .3,
			DaggerSacrifice: .1,
			Dagger: {
				DamageBonus: -.5,
				SkipChance: 0,
				CriticalBonus: 0,
				CriticalChance: .5,
				CriticalChanceBonus: 0
			},
			PactStacksMax: 3,
			SealHealth: .4,
			SealHealthPerStack: .1,
			ScytheChance: .5,
			Scythe: {
				DamageBonus: 1.1,
				SkipChance: .3,
				CriticalBonus: 0,
				CriticalChance: .5,
				CriticalChanceBonus: 0,
				SkipVariant: 3
			},
			Revived: {
				SkipChance: .3,
				CriticalBonus: 0,
				CriticalChance: .5,
				CriticalChanceBonus: 0,
				SkipVariant: 3
			}
		}
	}, {
		set: { value: function(config) {
			for (const key of Object.keys(this)) this[key] = mergeDeep(this[key], (config || {})[key]);
		} },
		fromID: { value: function(index) {
			return Object.values(this)[index];
		} },
		ids: { value: function() {
			return this.classes().map((klass) => klass.ID);
		} },
		enabledIds: { value: function() {
			return this.classes().filter((klass) => !klass.Disabled || isSimulatorDebug).map((klass) => klass.ID);
		} },
		classes: { value: function() {
			return Object.values(this).filter((klassLike) => "ID" in klassLike);
		} }
	});
	const CONFIG_DEFAULTS = structuredClone({ ...CONFIG });
	function resetState() {
		FIGHT_LOG.reset();
		FIGHT_LOG_ENABLED = false;
		Object.assign(FLAGS, FLAGS_DEFAULTS);
		const config = CONFIG;
		for (const key of Object.keys(config)) config[key] = structuredClone(CONFIG_DEFAULTS[key]);
	}
	function getRandom(success) {
		return success && Math.random() < success;
	}
	function isObject(item) {
		return item && typeof item === "object" && !Array.isArray(item);
	}
	function mergeDeep(target, source) {
		let output = Object.assign({}, target);
		if (isObject(target) && isObject(source)) for (const key of Object.keys(source)) if (isObject(source[key])) output[key] = mergeDeep(target[key] || {}, source[key]);
		else Object.assign(output, { [key]: source[key] });
		return output;
	}
	function clamp(value, min, max) {
		return value <= min ? min : value >= max ? max : value;
	}
	const SNACKS = {
		"1": {
			RuneDamageType: 40,
			RuneDamageBonus: 30
		},
		"1_legendary": {
			RuneDamageType: 40,
			RuneDamageBonus: 50
		},
		"2": {
			RuneDamageType: 41,
			RuneDamageBonus: 30
		},
		"2_legendary": {
			RuneDamageType: 41,
			RuneDamageBonus: 50
		},
		"3": {
			RuneDamageType: 42,
			RuneDamageBonus: 30
		},
		"3_legendary": {
			RuneDamageType: 42,
			RuneDamageBonus: 50
		},
		"4": {
			RuneResistanceFireBonus: 30,
			RuneResistanceColdBonus: 30
		},
		"4_legendary": {
			RuneResistanceFireBonus: 50,
			RuneResistanceColdBonus: 50
		},
		"5": {
			RuneResistanceLightningBonus: 30,
			RuneResistanceFireBonus: 30
		},
		"5_legendary": {
			RuneResistanceLightningBonus: 50,
			RuneResistanceFireBonus: 50
		},
		"6": {
			RuneResistanceColdBonus: 30,
			RuneResistanceLightningBonus: 30
		},
		"6_legendary": {
			RuneResistanceColdBonus: 50,
			RuneResistanceLightningBonus: 50
		},
		"7": { AttributeBonus: .1 },
		"7_legendary": { AttributeBonus: .2 },
		"8": { ConstitutionBonus: .1 },
		"8_legendary": { ConstitutionBonus: .2 },
		"9": { LuckBonus: .15 },
		"9_legendary": { LuckBonus: .3 },
		"10": { CriticalBonus: .35 },
		"10_legendary": { CriticalBonus: .5 },
		"11": { MaximumDamageReductionBonus: 10 },
		"11_legendary": { MaximumDamageReductionBonus: 20 },
		"12": { SideAttributeBonus: .15 },
		"12_legendary": { SideAttributeBonus: .3 },
		"13": {},
		"13_legendary": {}
	};
	var SimulatorModel = class SimulatorModel {
		static initializeFighters(fighterA, fighterB) {
			fighterA.initialize(fighterB);
			fighterB.initialize(fighterA);
		}
		static create(index, player) {
			return new {
				[1]: WarriorModel,
				[2]: MageModel,
				[3]: ScoutModel,
				[4]: AssassinModel,
				[5]: BattlemageModel,
				[6]: BerserkerModel,
				[7]: DemonHunterModel,
				[8]: DruidModel,
				[9]: BardModel,
				[10]: NecromancerModel,
				[11]: PaladinModel,
				[12]: PlagueDoctorModel,
				[13]: BloodWeaverModel
			}[player.Class](index, player);
		}
		static normalize(player) {
			return mergeDeep({
				Dungeons: {
					Player: 0,
					Group: 0
				},
				Fortress: { Gladiator: 0 },
				Potions: { Life: 0 },
				Runes: {
					Health: 0,
					ResistanceCold: 0,
					ResistanceFire: 0,
					ResistanceLightning: 0
				},
				Items: {
					Hand: { HasEnchantment: false },
					Wpn1: {
						AttributeTypes: { 2: 0 },
						Attributes: { 2: 0 },
						DamageMax: 2,
						DamageMin: 1,
						HasEnchantment: false
					},
					Wpn2: {
						AttributeTypes: { 2: 0 },
						Attributes: { 2: 0 },
						DamageMax: 2,
						DamageMin: 1,
						HasEnchantment: false
					}
				}
			}, player);
		}
		constructor(index, player) {
			this.Index = index;
			this.Player = SimulatorModel.normalize(player);
			const snack = SNACKS[player.Snack];
			this.Snack = { ...snack };
			this.Snack.DamageBonus = this.Player.SnackPotency;
			this.Data = null;
			this.DataHash = String(Math.random());
			this.DataCache = Object.create(null);
			this.ConfigKey = this.constructor.name.slice(0, -5);
			this.Config = Object.assign(Object.create(null), CONFIG[this.ConfigKey], CONFIG.General);
			this.AttackFirst = this.Player.Items.Hand.HasEnchantment || false;
			this.TotalHealth = this.getHealth();
		}
		getAttribute(source) {
			let attribute = this.Player[source.Config.Attribute].Total;
			if (this.Config.Attribute === source.Config.Attribute) attribute *= 1 + (this.Snack.AttributeBonus ?? 0);
			else attribute *= 1 + (this.Snack.SideAttributeBonus ?? 0);
			return attribute;
		}
		getDamageReduction(source, maximumReduction = this.Config.MaximumDamageReduction, flatBonusReduction = 0) {
			if (source.Config.BypassDamageReduction) return 0;
			else if (FLAGS.MaximumDamageReduction) return this.Config.MaximumDamageReductionMultiplier * maximumReduction;
			else return this.Config.MaximumDamageReductionMultiplier * Math.min(maximumReduction + (this.Snack.MaximumDamageReductionBonus ?? 0), flatBonusReduction + this.Player.Armor / source.Player.Level);
		}
		getSkipChance(source) {
			if (source.Config.BypassSkipChance) return 0;
			else if (this.Config.UseBlockChance && typeof this.Player.BlockChance !== "undefined") return this.Player.BlockChance / 100;
			else return this.Config.SkipChance;
		}
		getCriticalChance(target, maximumChance = .5, bonusChance = 0) {
			return Math.min(maximumChance, bonusChance + this.Player.Luck.Total * 2.5 / target.Player.Level / 100);
		}
		getCriticalMultiplier(weapon, weapon2, target) {
			let multiplier = this.Config.CritBase;
			if (weapon.HasEnchantment || weapon2 && weapon2.HasEnchantment) multiplier += this.Config.CritEnchantmentBonus;
			let ownGladiator = this.Player.Fortress.Gladiator || 0;
			let reducingGladiator = target.Player.Fortress.Gladiator || 0;
			if (FLAGS.Gladiator15) {
				ownGladiator = this.Player.NoGladiator ? 0 : 15;
				reducingGladiator = target.Player.NoGladiator ? 0 : 15;
			}
			if (FLAGS.NoGladiatorReduction) reducingGladiator = 0;
			multiplier += this.Config.CritGladiatorBonus * Math.max(0, ownGladiator - reducingGladiator);
			multiplier += this.Snack.CriticalBonus ?? 0;
			return multiplier;
		}
		getHealth() {
			if (this.Player.Health) return this.Player.Health;
			else {
				let health = this.Player.Constitution.Total;
				health *= this.Config.HealthMultiplier;
				health *= 1 + (this.Snack.ConstitutionBonus ?? 0);
				health *= this.Player.Level + 1;
				health = Math.ceil(health * (1 + this.Player.Potions.Life / 100));
				health = Math.ceil(health * (1 + this.Player.Dungeons.Player / 100));
				health = Math.ceil(health * (1 + this.Player.Runes.Health / 100));
				health = Math.ceil(health * (typeof this.Player.HealthMultiplier === "undefined" ? 1 : this.Player.HealthMultiplier));
				return health;
			}
		}
		getWeaponMultiplier() {
			return this.Config.WeaponMultiplier;
		}
		getBaseDamage(secondary = false) {
			if (this.Player.Level > 10 && !this.Player.NoBaseDamage) {
				let multiplier = .7;
				if (this.Player.Class === 4) multiplier = secondary ? 1.25 : .875;
				const num = multiplier * (this.Player.Level - 9) * this.getWeaponMultiplier();
				return {
					DamageMin: Math.max(1, Math.ceil(num * 2 / 3)),
					DamageMax: Math.max(2, Math.round(num * 4 / 3))
				};
			} else return {
				DamageMin: 1,
				DamageMax: 2
			};
		}
		getDamageBase(weapon, target) {
			const rf = target.Player.Runes.ResistanceFire + (target.Snack.RuneResistanceFireBonus ?? 0);
			const rc = target.Player.Runes.ResistanceCold + (target.Snack.RuneResistanceColdBonus ?? 0);
			const rl = target.Player.Runes.ResistanceLightning + (target.Snack.RuneResistanceLightningBonus ?? 0);
			let rd = weapon.Attributes[2];
			let rr = 0;
			const runeType = weapon.AttributeTypes[2] === 999 ? 999 : this.Snack.RuneDamageType ?? weapon.AttributeTypes[2];
			if (runeType === 999) {
				rd += this.Snack.RuneDamageBonus ?? 0;
				rr = Math.min(rf, rc, rl);
			} else if (runeType === 40) {
				rd += this.Snack.RuneDamageBonus ?? 0;
				rr = rf;
			} else if (runeType === 41) {
				rd += this.Snack.RuneDamageBonus ?? 0;
				rr = rc;
			} else if (runeType === 42) {
				rd += this.Snack.RuneDamageBonus ?? 0;
				rr = rl;
			} else rd = 0;
			let aa = this.getAttribute(this);
			let ad = FLAGS.NoAttributeReduction ? 0 : target.getAttribute(this) / 2;
			let base = (1 + this.Player.Dungeons.Group / 100) * (1 - target.getDamageReduction(this) / 100) * (1 + (1 - Math.min(75, rr) / 100) * (Math.min(60, rd) / 100));
			base *= this.getDamageMultiplier(target);
			base *= 1 + Math.max(aa / 2, aa - ad) / 10;
			base *= 1 + (this.Snack.DamageBonus ?? 0) / 100;
			return base;
		}
		getDamageRange(weapon, target, secondary = false) {
			let base = this.getDamageBase(weapon, target);
			let baseDamage = this.getBaseDamage(secondary);
			const range = weapon.DamageMin >= baseDamage.DamageMin || weapon.DamageMax >= baseDamage.DamageMax ? weapon : baseDamage;
			return {
				Base: base,
				Max: base * range.DamageMax,
				Min: base * range.DamageMin
			};
		}
		initialize(target) {
			if (this.DataCache[target.DataHash]) this.State = this.Data = this.DataCache[target.DataHash];
			else {
				this.State = this.Data = Object.create(null);
				this.initializeData(target);
				this.DataCache[target.DataHash] = this.Data;
			}
		}
		initializeData(target) {
			const weapon1 = this.Player.Items.Wpn1;
			const weapon2 = this.Player.Items.Wpn2;
			this.Data.Weapon1 = this.getDamageRange(weapon1, target);
			this.Data.SkipChance = this.getSkipChance(target);
			this.Data.CriticalChance = this.getCriticalChance(target);
			this.Data.CriticalMultiplier = this.getCriticalMultiplier(weapon1, weapon2, target);
			this.Data.ReceivedDamageMultiplier = 1;
			this.Data.SkipVariant = this.Config.SkipVariant;
		}
		resetHealth() {
			this.Health = this.TotalHealth;
		}
		resetInternalState() {
			this.State = this.Data;
			this.SkipCount = 0;
			this.DeathTriggers = 0;
		}
		getCurrentStateForLog() {
			return 0;
		}
		getCurrentEffectsForLog() {
			return [];
		}
		specialState() {
			return this.State !== this.Data;
		}
		enterState(state = this.Data) {
			this.State = state;
		}
		attack(instance, damage, target, skipped, critical, attackType, attackTypeCritical) {
			if (critical) damage *= this.State.CriticalMultiplier;
			damage = Math.trunc(damage * target.State.ReceivedDamageMultiplier);
			if (skipped) target.SkipCount++;
			else target.SkipCount = 0;
			return target.applyAttack(instance, this, damage, skipped, critical, critical ? attackTypeCritical : attackType, skipped ? target.State.SkipVariant : 0) != STATE_DEAD;
		}
		applyAttack(instance, source, damage, skipped, critical, attackType, defenseType) {
			if (!skipped) this.Health -= damage;
			if (FIGHT_LOG_ENABLED) FIGHT_LOG.logRound(source, this, skipped ? 0 : damage, attackType, defenseType);
			return this.Health > 0 ? STATE_ALIVE : STATE_DEAD;
		}
		getDamageMultiplier(target) {
			let multiplier = this.Config.DamageMultiplier;
			if (typeof this.Config[`${target.ConfigKey}DamageBonus`] !== "undefined") multiplier += this.Config[`${target.ConfigKey}DamageBonus`];
			if (typeof this.Config[`${target.ConfigKey}DamageMultiplier`] !== "undefined") multiplier *= this.Config[`${target.ConfigKey}DamageMultiplier`];
			return multiplier;
		}
		before(_instance, _target) {}
		control(instance, target) {
			const weapon = this.State.Weapon1;
			return this.attack(instance, instance.getRage() * (Math.random() * (1 + weapon.Max - weapon.Min) + weapon.Min), target, target.skip(0), getRandom(this.State.CriticalChance), 0, 1);
		}
		skip(type) {
			if (this.Config.SkipType === type && getRandom(this.State.SkipChance) && this.SkipCount < this.Config.SkipLimit) {
				this.SkipCount++;
				return true;
			} else return false;
		}
		createState(target, config) {
			const state = {
				Config: config,
				SkipChance: target.Config.BypassSkipChance ? 0 : config.SkipChance,
				SkipVariant: this.Config.SkipVariant,
				CriticalMultiplier: (this.Config.CritBase + config.CriticalBonus) * this.Data.CriticalMultiplier / this.Config.CritBase,
				CriticalChance: this.getCriticalChance(target, config.CriticalChance, config.CriticalChanceBonus),
				ReceivedDamageMultiplier: 1,
				Weapon1: this.Data.Weapon1
			};
			if (typeof config.DamageBonus !== "undefined") {
				let classMultiplier = 1;
				if (typeof this.Config[`${target.ConfigKey}DamageMultiplier`] !== "undefined") classMultiplier = this.Config[`${target.ConfigKey}DamageMultiplier`];
				const base = this.getDamageMultiplier(target);
				const multiplier = (base / classMultiplier + config.DamageBonus) * classMultiplier / base;
				state.Weapon1 = {
					Base: multiplier * this.Data.Weapon1.Base,
					Max: multiplier * this.Data.Weapon1.Max,
					Min: multiplier * this.Data.Weapon1.Min
				};
			}
			if (typeof config.SkipVariant !== "undefined") state.SkipVariant = config.SkipVariant;
			if (typeof config.DamageReductionBonus !== "undefined" || typeof config.MaximumDamageReductionBonus !== "undefined") state.ReceivedDamageMultiplier = (1 - this.getDamageReduction(target, this.Config.MaximumDamageReduction + (config.MaximumDamageReductionBonus ?? 0), config.DamageReductionBonus ?? 0) / 100) / (1 - this.getDamageReduction(target) / 100);
			return state;
		}
	};
	var WarriorModel = class extends SimulatorModel {};
	var MageModel = class extends SimulatorModel {};
	var ScoutModel = class extends SimulatorModel {};
	var AssassinModel = class extends SimulatorModel {
		initializeData(target) {
			super.initializeData(target);
			this.Data.Weapon2 = this.getDamageRange(this.Player.Items.Wpn2, target, true);
		}
		control(instance, target) {
			const weapon1 = this.State.Weapon1;
			if (this.attack(instance, instance.getRage() * (Math.random() * (1 + weapon1.Max - weapon1.Min) + weapon1.Min), target, getRandom(target.State.SkipChance) && target.Config.SkipType === 0, getRandom(this.State.CriticalChance), 0, 1)) {
				const weapon2 = this.State.Weapon2;
				return this.attack(instance, instance.getRage() * (Math.random() * (1 + weapon2.Max - weapon2.Min) + weapon2.Min), target, getRandom(target.State.SkipChance) && target.Config.SkipType === 0, getRandom(this.State.CriticalChance), 100, 101);
			} else return false;
		}
	};
	var BattlemageModel = class extends SimulatorModel {
		getFireballDamage(target) {
			if (target.Config.BypassSpecial) return 0;
			else {
				const multiplier = .05 * target.Config.HealthMultiplier;
				return Math.min(Math.ceil(target.TotalHealth / 3), Math.ceil(this.TotalHealth * multiplier));
			}
		}
		before(instance, target) {
			instance.getRage();
			const damage = this.getFireballDamage(target);
			target.applyAttack(instance, this, damage, false, false, 10, damage === 0 ? 5 : 0);
		}
	};
	var BerserkerModel = class extends SimulatorModel {
		getCurrentStateForLog() {
			return this.SkipCount > 0 ? 30 : 0;
		}
		control(instance, target) {
			const weapon = this.State.Weapon1;
			return this.attack(instance, instance.getRage() * (Math.random() * (1 + weapon.Max - weapon.Min) + weapon.Min), target, getRandom(target.State.SkipChance) && target.Config.SkipType === 0, getRandom(this.State.CriticalChance), 0, 1);
		}
	};
	var DemonHunterModel = class extends SimulatorModel {
		applyAttack(instance, source, damage, skipped, critical, attackType, defenseType) {
			const state = super.applyAttack(instance, source, damage, skipped, critical, attackType, defenseType);
			if (state == STATE_DEAD) {
				const reviveChance = this.Config.ReviveChance - this.Config.ReviveChanceDecay * this.DeathTriggers;
				if (!source.Config.BypassSpecial && this.DeathTriggers < this.Config.ReviveMax && getRandom(reviveChance)) {
					this.Health = this.TotalHealth * Math.max(this.Config.ReviveHealthMin, this.Config.ReviveHealth - this.DeathTriggers * this.Config.ReviveHealthDecay);
					this.DeathTriggers += 1;
					instance.getRage();
					if (FIGHT_LOG_ENABLED) FIGHT_LOG.logRound(this, this, 0, 14, 0);
					return STATE_ALIVE;
				}
			}
			return state;
		}
		attack(instance, damage, target, skipped, critical, attackType, attackTypeCritical) {
			const multiplier = Math.max(this.Config.ReviveDamageMin, this.Config.ReviveDamage - this.DeathTriggers * this.Config.ReviveDamageDecay);
			return super.attack(instance, damage * multiplier, target, skipped, critical, attackType, attackTypeCritical);
		}
	};
	var DruidModel = class extends SimulatorModel {
		constructor(i, p) {
			super(i, p);
			this.SwoopMultiplier = (this.Config.DamageMultiplier + this.Config.SwoopBonus) / this.Config.DamageMultiplier;
		}
		resetInternalState() {
			super.resetInternalState();
			this.SwoopChance = this.Config.SwoopChance;
			this.RequestState = false;
		}
		initializeData(target) {
			super.initializeData(target);
			this.Data.RageState = this.createState(target, this.Config.Rage);
		}
		getCurrentStateForLog() {
			return this.specialState() ? 11 : 10;
		}
		control(instance, target) {
			if (this.RequestState) {
				this.RequestState = false;
				this.enterState(this.Data.RageState);
			} else if (this.specialState()) this.enterState();
			if (target.Config.BypassSpecial) {} else if (!this.attackSwoop(instance, target)) return false;
			return super.control(instance, target);
		}
		attackSwoop(instance, target) {
			if (this.Health <= 0) return false;
			else if (!this.specialState() && this.SwoopChance > 0 && getRandom(this.SwoopChance)) {
				this.SwoopChance = clamp(this.SwoopChance - this.Config.SwoopChanceDecay, this.Config.SwoopChanceMin, this.Config.SwoopChanceMax);
				const weapon = this.State.Weapon1;
				const damage = instance.getRage() * (Math.random() * (1 + weapon.Max - weapon.Min) + weapon.Min);
				const wasSkipped = target.skip(0);
				const wasCritical = getRandom(this.State.CriticalChance);
				const multiplier = wasCritical && this.Config.CriticalSwoopBug ? (this.State.CriticalMultiplier + this.SwoopMultiplier - 1) / this.State.CriticalMultiplier : this.SwoopMultiplier;
				return this.attack(instance, damage * multiplier, target, wasSkipped, wasCritical, 13, 16);
			} else return true;
		}
		applyAttack(instance, source, damage, skipped, critical, attackType, defenseType) {
			if (skipped && !this.specialState()) this.RequestState = true;
			return super.applyAttack(instance, source, damage, skipped, critical, attackType, defenseType);
		}
	};
	var BardModel = class extends SimulatorModel {
		constructor(i, p) {
			super(i, p);
			this.Bracket0 = this.Config.EffectBaseChance[0];
			this.Bracket1 = this.Bracket0 + this.Config.EffectBaseChance[1];
			this.Bracket2 = this.Bracket1 + this.Config.EffectBaseChance[2];
		}
		resetInternalState() {
			super.resetInternalState();
			this.EffectCurrent = 0;
			this.EffectReset = 0;
			this.EffectCounter = this.Config.EffectRounds;
			this.EffectRound = this.Config.EffectRounds;
		}
		initializeData(target) {
			super.initializeData(target);
			this.Data.Songs = this.Config.EffectValues.map((effectValue) => {
				const multiplier = 1 + effectValue;
				return {
					SkipChance: this.Data.SkipChance,
					CriticalMultiplier: this.Config.CriticalSongBug ? (this.Data.CriticalMultiplier + multiplier) / multiplier : this.Data.CriticalMultiplier,
					CriticalChance: this.Data.CriticalChance,
					ReceivedDamageMultiplier: 1,
					SkipVariant: this.Config.SkipVariant,
					Weapon1: {
						Base: multiplier * this.Data.Weapon1.Base,
						Max: multiplier * this.Data.Weapon1.Max,
						Min: multiplier * this.Data.Weapon1.Min
					}
				};
			});
		}
		getCurrentEffectsForLog() {
			if (this.specialState()) return [{
				type: 1,
				duration: this.EffectReset - this.EffectCounter,
				tier: this.EffectLevel
			}];
			else return [];
		}
		rollEffect() {
			const roll = Math.random() * this.Bracket2;
			const level = roll <= this.Bracket0 ? 0 : roll <= this.Bracket1 ? 1 : 2;
			this.EffectLevel = level + 1;
			this.EffectReset = this.Config.EffectBaseDuration[level];
			this.EffectCounter = 0;
			this.EffectRound = 0;
			this.enterState(this.Data.Songs[level]);
		}
		consumeMultiplier(_target) {
			this.EffectCounter += 1;
			if (this.EffectCounter >= this.EffectReset) this.enterState();
		}
		control(instance, target) {
			if (!target.Config.BypassSpecial) {
				this.EffectRound += 1;
				if (this.EffectRound >= this.Config.EffectRounds) this.rollEffect();
			}
			return super.control(instance, target);
		}
		attack(instance, damage, target, skipped, critical, attackType, attackTypeCritical) {
			const state = super.attack(instance, damage, target, skipped, critical, attackType, attackTypeCritical);
			if (this.specialState()) this.consumeMultiplier(target);
			return state;
		}
	};
	var PaladinModel = class extends SimulatorModel {
		initializeData(target) {
			super.initializeData(target);
			this.Data.Stances = this.Config.Stances.map((stance) => {
				const data = this.createState(target, stance);
				data.StanceChangeChance = stance.StanceChangeChance;
				return data;
			});
		}
		resetInternalState() {
			super.resetInternalState();
			this.StanceIndex = this.Config.StanceInitial;
			this.enterState(this.Data.Stances[this.StanceIndex]);
		}
		getCurrentStateForLog() {
			if (this.StanceIndex === 1) return 20;
			else if (this.StanceIndex === 2) return 21;
			else return 0;
		}
		control(instance, target) {
			if (!target.Config.BypassSpecial && getRandom(this.State.StanceChangeChance)) {
				this.StanceIndex++;
				if (this.StanceIndex >= this.Config.Stances.length) this.StanceIndex = 0;
				this.enterState(this.Data.Stances[this.StanceIndex]);
			}
			return super.control(instance, target);
		}
		applyAttack(instance, source, damage, skipped, critical, attackType, defenseType) {
			if (skipped && this.StanceIndex === 1) {
				const maximumHeal = Math.max(0, this.TotalHealth - this.Health);
				damage = -Math.min(maximumHeal, Math.max(0, damage) * this.Config.Stances[1].HealMultiplier);
				skipped = false;
			}
			return super.applyAttack(instance, source, damage, skipped, critical, attackType, defenseType);
		}
	};
	var NecromancerModel = class extends SimulatorModel {
		initializeData(target) {
			super.initializeData(target);
			this.Data.Minions = this.Config.Summons.map((summon) => this.createState(target, summon));
		}
		resetInternalState() {
			super.resetInternalState();
			this.Minion = null;
		}
		getCurrentEffectsForLog() {
			if (this.Minion) return [{
				type: 2,
				duration: this.MinionDuration,
				tier: this.MinionType
			}];
			else return [];
		}
		summonMinion(target) {
			const type = Math.trunc(Math.random() * 3);
			const minion = this.Data.Minions[type];
			this.Minion = minion;
			this.MinionType = type + 1;
			this.MinionDuration = minion.Config.Duration;
			this.MinionRevives = minion.Config.ReviveCount;
			if (FIGHT_LOG_ENABLED) FIGHT_LOG.logRound(this, target, 0, 11, 0);
		}
		expireMinion() {
			this.MinionDuration--;
			if (this.MinionDuration <= 0) {
				if (getRandom(this.Minion.Config.ReviveChance) && this.MinionRevives > 0) {
					this.MinionDuration = this.Minion.Config.ReviveDuration;
					this.MinionRevives--;
				} else {
					this.Minion = null;
					this.enterState();
				}
			}
		}
		attackMinion(instance, target) {
			const weapon = this.State.Weapon1;
			return this.attack(instance, instance.getRage() * (Math.random() * (1 + weapon.Max - weapon.Min) + weapon.Min), target, target.skip(0), getRandom(this.State.CriticalChance), 12, 15);
		}
		control(instance, target) {
			if (target.Config.BypassSpecial) return super.control(instance, target);
			else if (this.Minion) {
				this.enterState();
				if (super.control(instance, target)) {
					this.enterState(this.Minion);
					const state = this.attackMinion(instance, target);
					this.expireMinion();
					return state;
				} else return false;
			} else if (getRandom(this.Config.SummonChance)) {
				instance.getRage();
				this.summonMinion(target);
				this.enterState(this.Minion);
				if (this.Config.SummonImmediateAttack) {
					const state = this.attackMinion(instance, target);
					this.expireMinion();
					return state;
				} else return true;
			} else return super.control(instance, target);
		}
	};
	var PlagueDoctorModel = class extends SimulatorModel {
		initializeData(target) {
			super.initializeData(target);
			this.Data.TinctureThrowState = this.createState(target, this.Config.TinctureThrow);
			this.Data.TinctureRounds = this.Config.TinctureRounds.map((t) => this.createState(target, t));
		}
		resetInternalState() {
			super.resetInternalState();
			this.Tincture = null;
			this.TinctureDuration = 0;
		}
		getCurrentEffectsForLog() {
			if (this.Tincture) return [{
				type: 3,
				duration: this.TinctureDuration,
				tier: 1
			}];
			else return [];
		}
		expireTincture() {
			this.TinctureDuration--;
			if (this.TinctureDuration <= 0) {
				this.Tincture = null;
				this.enterState();
			} else {
				this.Tincture = this.Data.TinctureRounds[this.TinctureDuration - 1] || null;
				this.enterState(this.Tincture);
			}
		}
		procTincturePoison(instance, target) {
			this.enterState(this.Tincture);
			const weapon = this.State.Weapon1;
			return this.attack(instance, instance.getRage() * (Math.random() * (1 + weapon.Max - weapon.Min) + weapon.Min), target, 0, getRandom(this.State.CriticalChance), 19, 20);
		}
		throwTincture(instance, target) {
			this.enterState(this.Data.TinctureThrowState);
			const weapon = this.State.Weapon1;
			const skipped = target.skip(0);
			if (!skipped) {
				this.TinctureDuration = 3;
				this.Tincture = this.Data.TinctureRounds[this.TinctureDuration - 1];
			}
			const state = this.attack(instance, instance.getRage() * (Math.random() * (1 + weapon.Max - weapon.Min) + weapon.Min), target, skipped, getRandom(this.State.CriticalChance), 17, 18);
			if (this.Tincture) this.enterState(this.Tincture);
			return state;
		}
		control(instance, target) {
			if (target.Config.BypassSpecial) return super.control(instance, target);
			else if (this.Tincture) {
				const deathTriggers = target.DeathTriggers;
				if (!this.procTincturePoison(instance, target)) return false;
				if (!this.Config.TinctureReviveBug || target.DeathTriggers === deathTriggers) this.enterState();
				const state = super.control(instance, target);
				this.expireTincture();
				return state;
			} else if (getRandom(this.Config.TinctureChance)) return this.throwTincture(instance, target);
			else return super.control(instance, target);
		}
	};
	var BloodWeaverModel = class extends SimulatorModel {
		initializeData(target) {
			super.initializeData(target);
			this.Data.DaggerState = this.createState(target, this.Config.Dagger);
			this.Data.ScytheState = this.createState(target, this.Config.Scythe);
			this.Data.RevivedState = this.createState(target, this.Config.Revived);
		}
		resetInternalState() {
			super.resetInternalState();
			this.PactStacks = 0;
		}
		getCurrentStateForLog() {
			return this.DeathTriggers > 0 ? 1 : 0;
		}
		getCurrentEffectsForLog() {
			if (this.PactStacks > 0) return [{
				type: 4,
				duration: -1,
				tier: this.PactStacks
			}];
			else return [];
		}
		attackDagger(instance, target) {
			this.Health = Math.trunc(this.Health * (1 - this.Config.DaggerSacrifice));
			this.PactStacks = Math.min(this.Config.PactStacksMax, this.PactStacks + 1);
			this.enterState(this.Data.DaggerState);
			const weapon = this.State.Weapon1;
			const state = this.attack(instance, instance.getRage() * (Math.random() * (1 + weapon.Max - weapon.Min) + weapon.Min), target, target.skip(0), getRandom(this.State.CriticalChance), 21, 22);
			this.enterState();
			return state;
		}
		attackScythe(instance, target) {
			this.enterState(this.Data.ScytheState);
			const weapon = this.State.Weapon1;
			const state = this.attack(instance, instance.getRage() * (Math.random() * (1 + weapon.Max - weapon.Min) + weapon.Min), target, target.skip(0), getRandom(this.State.CriticalChance), 24, 25);
			this.enterState(this.Data.RevivedState);
			return state;
		}
		control(instance, target) {
			if (target.Config.BypassSpecial) return super.control(instance, target);
			else if (this.DeathTriggers > 0) return getRandom(this.Config.ScytheChance) ? this.attackScythe(instance, target) : super.control(instance, target);
			else if (!super.control(instance, target)) return false;
			else if (getRandom(this.Config.DaggerChance)) return this.attackDagger(instance, target);
			else return true;
		}
		applyAttack(instance, source, damage, skipped, critical, attackType, defenseType) {
			const state = super.applyAttack(instance, source, damage, skipped, critical, attackType, defenseType);
			if (state == STATE_DEAD && this.DeathTriggers === 0 && !source.Config.BypassSpecial) {
				this.Health = Math.ceil(this.TotalHealth * (this.Config.SealHealth + this.Config.SealHealthPerStack * this.PactStacks));
				this.PactStacks = 0;
				this.DeathTriggers += 1;
				this.enterState(this.Data.RevivedState);
				instance.getRage();
				if (FIGHT_LOG_ENABLED) FIGHT_LOG.logRound(this, this, 0, 23, 0);
				return STATE_ALIVE;
			}
			return state;
		}
	};
	var SimulatorBase = class {
		getRage() {
			const rage = 1 + this.turn++ / 6;
			if (FIGHT_LOG_ENABLED) FIGHT_LOG.logRage(rage);
			return rage;
		}
		fight() {
			this.a.resetInternalState();
			this.b.resetInternalState();
			this.turn = 0;
			if (FIGHT_LOG_ENABLED) FIGHT_LOG.logInit(this.a, this.b);
			if (this.a.AttackFirst == this.b.AttackFirst ? getRandom(.5) : this.b.AttackFirst) {
				const swap = this.a;
				this.a = this.b;
				this.b = swap;
			}
			this.a.before(this, this.b);
			this.b.before(this, this.a);
			while (this.a.Health > 0 && this.b.Health > 0) {
				if (this.b.skip(1)) this.getRage();
				else this.a.control(this, this.b);
				const swap = this.a;
				this.a = this.b;
				this.b = swap;
			}
			return (this.a.Health > 0 ? this.a.Index : this.b.Index) == 0;
		}
	};

//#endregion
//#region src/sim/workers/pets.ts
	if (typeof WorkerGlobalScope !== "undefined" && self instanceof WorkerGlobalScope) self.addEventListener("message", function({ data: { config, players, mode, iterations, log } }) {
		resetState();
		CONFIG.set(config);
		FLAGS.log(!!log);
		FLAGS.set({ NoGladiatorReduction: true });
		if (mode == "pet") {
			const simulator = new PetSimulator();
			const p1 = PetModel.getModel(players[0], 0);
			const p2 = PetModel.getModel(players[1], 1);
			self.postMessage({
				results: simulator.simulate(p1, p2, iterations),
				logs: FIGHT_LOG.dump()
			});
		} else if (mode == "map") {
			const simulator = new PetSimulator();
			const p1 = PetModel.getModel(players[0], 0);
			const p2 = PetModel.getModel(players[1], 1);
			let r = [];
			let obj = players[0];
			let orig = obj.Level;
			let p100 = obj.At100 + 1;
			let origGladiator = obj.Gladiator;
			for (let level = Math.min(99, Math.max(0, obj.Level - 1)); level < 100; level++) {
				obj.Level = level + 1;
				if (obj.Level == 100 && orig != 100) obj.At100 = p100;
				if (typeof r[level] === "undefined") r[level] = [];
				obj.Gladiator = 15;
				r[level][15] = simulator.simulate(PetModel.upgrade(p1, obj), p2, iterations);
				if (typeof r[level - 1] !== "undefined") {
					if (r[level - 1][15] > r[level][15]) r[level][15] = r[level - 1][15];
				}
				if (r[level][15] == 0) for (let i = origGladiator; i < 15; i++) r[level][i] = 0;
				else for (let glad = 14; glad >= origGladiator; glad--) {
					obj.Gladiator = glad;
					r[level][glad] = simulator.simulate(PetModel.upgrade(p1, obj), p2, iterations);
					if (r[level][glad] > r[level][glad + 1]) r[level][glad] = r[level][glad + 1];
					if (typeof r[level - 1] !== "undefined") {
						if (r[level - 1][glad] > r[level][glad]) r[level][glad] = r[level - 1][glad];
					}
				}
				if (r[level][origGladiator] >= 50) break;
			}
			self.postMessage({ results: r });
		}
	});
	const HABITAT_SHADOW = 0;
	const HABITAT_LIGHT = 1;
	const HABITAT_EARTH = 2;
	const HABITAT_FIRE = 3;
	const HABITAT_WATER = 4;
	SimulatorModel.prototype.hasAdvantage = function(target) {
		if (this.Player.Boss || target.Player.Boss) return false;
		else switch (this.Player.Type) {
			case HABITAT_SHADOW: return target.Player.Type == HABITAT_WATER;
			case HABITAT_LIGHT: return target.Player.Type == HABITAT_SHADOW;
			case HABITAT_EARTH: return target.Player.Type == HABITAT_LIGHT;
			case HABITAT_FIRE: return target.Player.Type == HABITAT_EARTH;
			case HABITAT_WATER: return target.Player.Type == HABITAT_FIRE;
			default: return false;
		}
	};
	SimulatorModel.prototype.getDamageMultiplier = function(target) {
		const multiplier = this.Config.DamageMultiplier;
		if (this.hasAdvantage(target)) return multiplier * 1.25;
		else return multiplier;
	};
	const PET_CLASS_MAP = [
		[
			2,
			0,
			0,
			1,
			1,
			1,
			2,
			2,
			2,
			0,
			1,
			1,
			2,
			2,
			0,
			0,
			1,
			0,
			0,
			2
		],
		[
			0,
			0,
			1,
			1,
			2,
			2,
			1,
			0,
			0,
			1,
			1,
			2,
			2,
			1,
			1,
			0,
			0,
			0,
			1,
			2
		],
		[
			0,
			0,
			2,
			2,
			0,
			2,
			1,
			1,
			0,
			0,
			2,
			0,
			2,
			2,
			1,
			1,
			1,
			0,
			0,
			0
		],
		[
			2,
			2,
			0,
			1,
			1,
			2,
			2,
			1,
			0,
			1,
			1,
			2,
			2,
			2,
			2,
			2,
			1,
			0,
			1,
			0
		],
		[
			1,
			0,
			0,
			0,
			0,
			2,
			0,
			2,
			2,
			0,
			1,
			1,
			1,
			0,
			1,
			1,
			0,
			1,
			0,
			2
		]
	];
	const PET_FACTOR_MAP = [
		10,
		11,
		12,
		13,
		14,
		16,
		18,
		20,
		25,
		30,
		35,
		40,
		50,
		60,
		70,
		80,
		100,
		130,
		160,
		160
	];
	const PET_FACTOR_MAP_LUCK = [
		7.5,
		8.5,
		9,
		9.5,
		10.5,
		12,
		13.5,
		15,
		19,
		22.5,
		26,
		30,
		37.5,
		45,
		52.5,
		60,
		75,
		97.5,
		120,
		120
	];
	const PET_HABITAT_MAP = [
		1,
		3,
		6,
		10,
		14,
		18,
		22,
		26,
		30,
		34,
		38,
		42,
		46,
		50,
		54,
		58,
		62,
		66,
		70,
		75
	];
	var PetModel = class PetModel {
		static upgrade(model, obj) {
			const bonus = PetModel.getBonus(obj.Pack, obj.At100, obj.At150, obj.At200);
			const multiplier = (obj.Level + 1) * (1 + bonus / 100);
			const main = Math.trunc(PET_FACTOR_MAP[obj.Pet] * multiplier);
			const luck = Math.trunc(PET_FACTOR_MAP_LUCK[obj.Pet] * multiplier);
			const getAttribute = (type) => {
				return type === model.Config.Attribute ? main : Math.trunc(main / 2);
			};
			const damage = Math.trunc((obj.Level + 1) * model.Config.WeaponMultiplier);
			Object.assign(model.Player, {
				Level: obj.Level,
				Armor: obj.Level * model.Config.MaximumDamageReduction,
				Strength: { Total: getAttribute("Strength") },
				Dexterity: { Total: getAttribute("Dexterity") },
				Intelligence: { Total: getAttribute("Intelligence") },
				Constitution: { Total: main },
				Luck: { Total: luck },
				Fortress: { Gladiator: obj.Gladiator }
			});
			Object.assign(model.Player.Items.Wpn1, {
				DamageMin: damage,
				DamageMax: damage
			});
			return model;
		}
		static _normalize(boss, name, type, pet, level, bonus, gladiator) {
			const klass = PET_CLASS_MAP[type][pet] + 1;
			const multiplier = (level + 1) * (1 + bonus / 100);
			const main = Math.trunc(PET_FACTOR_MAP[pet] * multiplier);
			const luck = Math.trunc(PET_FACTOR_MAP_LUCK[pet] * multiplier);
			const config = CONFIG.fromID(klass);
			const damage = Math.trunc((level + 1) * config.WeaponMultiplier);
			const getAttribute = (type) => {
				return type === config.Attribute ? main : Math.trunc(main / 2);
			};
			return {
				Name: name,
				Boss: boss,
				Type: type,
				Pet: pet,
				Class: klass,
				Level: level,
				Armor: level * config.MaximumDamageReduction,
				Strength: { Total: getAttribute("Strength") },
				Dexterity: { Total: getAttribute("Dexterity") },
				Intelligence: { Total: getAttribute("Intelligence") },
				Constitution: { Total: main },
				Luck: { Total: luck },
				Fortress: { Gladiator: gladiator },
				Items: { Wpn1: {
					DamageMin: damage,
					DamageMax: damage
				} },
				NoBaseDamage: true
			};
		}
		static getBonus(pack, at100, at150, at200) {
			return 5 * Math.trunc(pack + at200 + at150 * .75 + at100 * .5);
		}
		static getPlayer(obj) {
			if (obj.Boss) {
				const level = PET_HABITAT_MAP[obj.Pet];
				const bonus = 5 + 5 * obj.Pet;
				return PetModel._normalize(true, obj.Name, obj.Type, obj.Pet, level, bonus, 0);
			} else {
				const bonus = PetModel.getBonus(obj.Pack, obj.At100, obj.At150, obj.At200);
				return PetModel._normalize(false, obj.Name, obj.Type, obj.Pet, obj.Level, bonus, obj.Gladiator);
			}
		}
		static getModel(obj, index = 0) {
			return SimulatorModel.create(index, PetModel.getPlayer(obj));
		}
	};
	var PetSimulator = class extends SimulatorBase {
		simulate(source, target, iterations) {
			this.cache(source, target);
			if ((this.ca.Player.Class == 2 || this.cb.Player.Class == 2) && !this.fightPossible() && !this.fightPossible(true)) return 0;
			else {
				let score = 0;
				for (let i = 0; i < iterations; i++) score += this.fight();
				return score / (iterations / 100);
			}
		}
		cache(source, target) {
			this.cacheReset(source);
			this.ca = source;
			this.cacheReset(target);
			this.cb = target;
			SimulatorModel.initializeFighters(this.ca, this.cb);
		}
		cacheReset(model) {
			model.Data = null;
			model.DataCache = Object.create(null);
			model.TotalHealth = model.getHealth();
		}
		fight() {
			this.a = this.ca;
			this.b = this.cb;
			this.a.resetHealth();
			this.b.resetHealth();
			return super.fight();
		}
		fightPossible(enemyStarts = false) {
			this.a = this.ca;
			this.b = this.cb;
			if (enemyStarts) [this.b, this.a] = [this.a, this.b];
			this.a.resetHealth();
			this.b.resetHealth();
			this.turn = 0;
			while (this.a.Health > 0 && this.b.Health > 0) {
				let rage = 1 + this.turn++ / 6;
				this.b.Health -= rage * this.a.Data.Weapon1.Min * (enemyStarts ? 1 : this.a.Data.CriticalMultiplier);
				if (this.b.Health <= 0) return !enemyStarts;
				rage = 1 + this.turn++ / 6;
				this.a.Health -= rage * this.b.Data.Weapon1.Min * (enemyStarts ? this.b.Data.CriticalMultiplier : 1);
				if (this.a.Health <= 0) return enemyStarts;
			}
		}
	};

//#endregion
})();
//# sourceMappingURL=pets-XDyfpgk-.js.map