// Plain-words meanings for the jargon used on the Defence page. Any word below that appears in a card
// gets a dotted underline (first time in that card only); hovering or tapping it shows the meaning.
// [word as shown in the pop-up, regex source that finds it in text, meaning]. Regexes are case-sensitive.

export const GLOSSARY = [
  /* ---------------- organisation */
  ['Corps', String.raw`\b[Cc]orps\b`, 'Two meanings. (1) A big fighting group of 2–3 divisions, roughly 40,000–60,000 soldiers under a Lieutenant General, e.g. 14 Corps in Leh. (2) A branch of the Army by job, e.g. the Armoured Corps or the Corps of Signals.'],
  ['Division', String.raw`\bdivisions?\b`, 'An Army formation of about 15,000 soldiers (3–4 brigades) under a Major General.'],
  ['Brigade', String.raw`\bbrigades?\b`, 'About 3,000 soldiers (3–4 battalions) under a Brigadier.'],
  ['Battalion', String.raw`\bbattalions?\b`, 'About 800 soldiers under a Colonel; the basic unit soldiers belong to.'],
  ['Platoon', String.raw`\bplatoons?\b`, 'About 30 soldiers: three sections of about 10.'],
  ['Command', String.raw`\b(Northern|Western|Eastern|Southern|Central|South Western) [Cc]ommand\b`, 'The top regional headquarters of a service. It controls all of that service\'s units in a region, e.g. the Army\'s Northern Command at Udhampur.'],
  ['Theatre command', String.raw`\b[Tt]heatre commands?\b`, 'One commander for one front (say the China border), with Army, Navy and Air Force units all under them. Today each service has its own separate commands.'],
  ['Theaterisation', String.raw`\b[Tt]heat(er|re)i[sz]ation\b`, 'Reorganising the 17 separate service commands into a few joint theatre commands, so the three services fight as one team.'],
  ['Jointness', String.raw`\b[Jj]ointness\b`, 'The three services planning, training, buying and fighting together instead of separately.'],
  ['Tri-service', String.raw`\b[Tt]ri-service\b`, 'Involving all three services: Army, Navy and Air Force.'],
  ['CDS', String.raw`\bCDS\b`, 'Chief of Defence Staff: the senior-most military officer. Chairs the three chiefs and pushes them to work together, but does not command troops.'],
  ['DMA', String.raw`\bDMA\b`, 'Department of Military Affairs in the Ministry of Defence, headed by the CDS.'],
  ['CCS', String.raw`\bCCS\b`, 'Cabinet Committee on Security: the PM with the Defence, Home, Finance and External Affairs ministers. Approves wars, big deals and nuclear matters.'],
  ['MoD', String.raw`\bMoD\b`, 'Ministry of Defence.'],
  ['MHA', String.raw`\bMHA\b`, 'Ministry of Home Affairs: controls the border guards and armed police, not the armed forces.'],
  ['CAPF', String.raw`\bCAPFs?\b`, 'Central Armed Police Forces (BSF, CRPF, ITBP, SSB, CISF…), under the Home Ministry. Armed police, not the military.'],
  ['Raksha Mantri', String.raw`\bRaksha Mantri\b`, 'The Defence Minister.'],
  ['Supreme Commander', String.raw`\bSupreme Commander\b`, 'The President\'s title as head of the armed forces (Art. 53). In practice the elected government decides.'],
  ['DAC', String.raw`\bDAC\b`, 'Defence Acquisition Council, chaired by the Defence Minister. Gives the first approval to buy equipment.'],
  ['AoN', String.raw`\bAoN\b`, 'Acceptance of Necessity: the DAC\'s "yes, we need this", the first step of a purchase. It is not yet an order.'],
  ['SQR', String.raw`\bSQRs?\b`, 'Services Qualitative Requirements: the list of what the forces want a weapon to do.'],
  ['SFC', String.raw`\bStrategic Forces Command\b`, 'The tri-service command that looks after India\'s nuclear missiles and weapons (2003).'],
  ['LoC / LAC', String.raw`\b(LoC|LAC)\b`, 'LoC: Line of Control with Pakistan in J&K. LAC: Line of Actual Control with China. Neither is an agreed international border.'],
  ['SEAD', String.raw`\bSEAD\b`, 'Suppression of Enemy Air Defences: knocking out enemy radars and missiles so your aircraft can fly safely.'],

  /* ---------------- makers and labs */
  ['DRDO', String.raw`\bDRDO\b`, 'Defence Research and Development Organisation: the government\'s weapons research body, with about 50 labs.'],
  ['HAL', String.raw`\bHAL\b`, 'Hindustan Aeronautics Limited, Bengaluru: the government company that builds aircraft, helicopters and engines.'],
  ['BEL', String.raw`\bBEL\b`, 'Bharat Electronics Limited: the government company that makes radars and military electronics.'],
  ['BDL', String.raw`\bBDL\b`, 'Bharat Dynamics Limited, Hyderabad: the government company that makes missiles and torpedoes.'],
  ['MDL', String.raw`\bMDL\b`, 'Mazagon Dock Shipbuilders, Mumbai: builds destroyers, frigates and submarines.'],
  ['GRSE', String.raw`\bGRSE\b`, 'Garden Reach Shipbuilders & Engineers, Kolkata: a government shipyard.'],
  ['GSL', String.raw`\bGSL\b`, 'Goa Shipyard Limited: a government shipyard.'],
  ['CSL', String.raw`\bCSL\b`, 'Cochin Shipyard Limited, Kochi: built INS Vikrant.'],
  ['HSL', String.raw`\bHSL\b`, 'Hindustan Shipyard Limited, Visakhapatnam.'],
  ['DPSU', String.raw`\bDPSUs?\b`, 'Defence Public Sector Undertaking: a government-owned defence company such as HAL or BEL.'],
  ['OFB', String.raw`\bOFB\b`, 'Ordnance Factory Board: the old government arms factories, split into 7 companies in 2021.'],
  ['OEM', String.raw`\bOEMs?\b`, 'Original Equipment Manufacturer: the company that designed and makes a weapon.'],
  ['JV', String.raw`\bJV\b`, 'Joint venture: a company set up together by two partners.'],
  ['Licence-built', String.raw`\b[Ll]icence[- ](built|production|produced)\b`, 'Made in India from a foreign design, with the foreign company\'s permission and drawings. Made here, but not designed here.'],
  ['Transfer of technology', String.raw`\b[Tt]ransfer of technology\b|\bToT\b`, 'The seller teaches the buyer how to make the item, so it can be built in India.'],
  ['IDDM', String.raw`\bIDDM\b`, 'Indigenously Designed, Developed and Manufactured: designed and made in India, the most preferred way to buy.'],
  ['Indigenous', String.raw`\b[Ii]ndigenous(ly)?\b`, 'Designed and/or made in India.'],
  ['Induction', String.raw`\b[Ii]nduct(ion|ed)\b`, 'When a new weapon formally joins a service and is handed to units.'],
  ['IGMDP', String.raw`\bIGMDP\b`, 'Integrated Guided Missile Development Programme (1983–2008), led by Dr Kalam: India\'s first missile family.'],

  /* ---------------- missiles */
  ['Ballistic missile', String.raw`\b[Bb]allistic\b`, 'A missile fired high up by a rocket that then falls on its target like a thrown stone. The rocket burns only at the start.'],
  ['Cruise missile', String.raw`\b[Cc]ruise\b`, 'A missile that flies like a small pilotless plane, with an engine running all the way, low and flat inside the air.'],
  ['Quasi-ballistic', String.raw`\b[Qq]uasi-ballistic\b`, 'Fired like a ballistic missile but on a low, flat arc, and it can twist and turn near the end, so it is hard to predict.'],
  ['Hypersonic', String.raw`\b[Hh]ypersonic\b`, 'Faster than five times the speed of sound (Mach 5, about 6,000 km/h).'],
  ['Supersonic', String.raw`\b[Ss]upersonic\b`, 'Faster than sound (Mach 1, about 1,235 km/h at sea level).'],
  ['Subsonic', String.raw`\b[Ss]ubsonic\b`, 'Slower than the speed of sound.'],
  ['Mach', String.raw`\bMach\b`, 'Speed compared with the speed of sound. Mach 1 = speed of sound; Mach 3 = three times it.'],
  ['HGV', String.raw`\bHGV\b|\b[Hh]ypersonic glide\b`, 'Hypersonic glide vehicle: a rocket throws it high, then it glides down at over Mach 5, skipping and turning, too low and unpredictable for most defences.'],
  ['Scramjet', String.raw`\b[Ss]cramjet\b`, 'A jet engine with no moving parts that burns fuel in air rushing through it faster than sound. Needed for hypersonic cruise.'],
  ['Ramjet', String.raw`\b[Rr]amjet\b`, 'A jet engine with no compressor: the missile\'s own speed squeezes the air. Works only once the missile is already fast.'],
  ['SFDR', String.raw`\bSFDR\b`, 'Solid-fuel ducted ramjet: solid fuel burned in a ramjet, so an air-to-air missile keeps its speed to long range.'],
  ['SAM', String.raw`\bSAMs?\b`, 'Surface-to-air missile: fired from the ground or a ship at aircraft, drones or missiles.'],
  ['AAM', String.raw`\bAAMs?\b`, 'Air-to-air missile: fired by one aircraft at another.'],
  ['ATGM', String.raw`\bATGMs?\b`, 'Anti-tank guided missile.'],
  ['MANPADS', String.raw`\bMANPADS\b`, 'Man-portable air defence: a missile a soldier fires from the shoulder at aircraft.'],
  ['VSHORADS', String.raw`\bVSHORADS\b`, 'Very short-range air defence system: a shoulder-fired anti-aircraft missile (about 6 km).'],
  ['QRSAM', String.raw`\bQRSAM\b`, 'Quick reaction surface-to-air missile: on trucks, can search and fire on the move (about 30 km).'],
  ['MRSAM', String.raw`\bMRSAM\b`, 'Medium-range surface-to-air missile (Barak-8 family), made with Israel (70–100 km).'],
  ['BVR', String.raw`\bBVR\b`, 'Beyond visual range: an air-to-air missile that hits a plane too far away to see.'],
  ['SRBM / MRBM / IRBM / ICBM', String.raw`\b(SRBM|MRBM|IRBM|ICBM|BRBM)s?\b`, 'Ballistic missiles by range: short (300–1,000 km), medium (1,000–3,000), intermediate (3,000–5,500) and intercontinental (over 5,500 km).'],
  ['SLBM', String.raw`\bSLBMs?\b`, 'Submarine-launched ballistic missile, e.g. K-4.'],
  ['LACM', String.raw`\bLACM\b`, 'Land-attack cruise missile.'],
  ['MIRV', String.raw`\bMIRV\b`, 'One missile carrying several warheads that each go to a different target.'],
  ['MaRV', String.raw`\bMaRV\b`, 'A warhead that can change course while falling, to dodge interceptors.'],
  ['CEP', String.raw`\bCEP\b`, 'Accuracy measure: half the shots land within this distance of the target.'],
  ['Canister', String.raw`\b[Cc]anister(ised|isation)?\b`, 'The missile is sealed in a tube that is also its launcher: it keeps for years, moves easily and fires quickly.'],
  ['Warhead', String.raw`\b[Ww]arheads?\b`, 'The explosive part of a missile or torpedo, normal or nuclear.'],
  ['Payload', String.raw`\b[Pp]ayloads?\b`, 'What a missile, drone or rocket carries: a warhead, camera or satellite.'],
  ['Seeker', String.raw`\b[Ss]eekers?\b`, 'The "eye" in a missile\'s nose (radar, heat camera or laser sensor) that finds the target at the end.'],
  ['Fire-and-forget', String.raw`\b[Ff]ire-and-forget\b`, 'After launch the missile guides itself; the shooter can take cover or move away.'],
  ['Anti-radiation', String.raw`\b[Aa]nti-radiation\b`, 'A missile that homes on the radio waves an enemy radar sends out, to destroy the radar.'],
  ['Stand-off', String.raw`\b[Ss]tand-off\b`, 'Fired from far away, outside the reach of the enemy\'s air defences.'],
  ['Interceptor', String.raw`\b[Ii]nterceptors?\b`, 'A missile built to shoot down another missile.'],
  ['BMD', String.raw`\bBMD\b`, 'Ballistic missile defence: radars and interceptors that shoot down incoming ballistic missiles.'],
  ['Exo- / endo-atmospheric', String.raw`\b([Ee]xo|[Ee]ndo)-atmospheric\b|\b[Ee]xo- and endo-atmospheric\b`, 'Exo: above the air (over ~100 km). Endo: inside the air. Interceptors are built for one or the other.'],
  ['ASAT', String.raw`\bASAT\b`, 'Anti-satellite weapon. India tested one in Mission Shakti (2019).'],
  ['MTCR', String.raw`\bMTCR\b`, 'Missile Technology Control Regime: a club of countries that limits the sale of missiles that can carry 500 kg beyond 300 km. India joined in 2016.'],
  ['NOTAM', String.raw`\bNOTAM\b`, 'Notice to Airmen: a warning that closes airspace, e.g. before a missile test.'],
  ['TVC', String.raw`\bTVC\b`, 'Thrust vector control: steering by tilting the rocket\'s exhaust.'],
  ['IIR', String.raw`\bIIR\b`, 'Imaging infrared: the missile sees a heat picture of the target and locks on to it.'],
  ['Trajectory', String.raw`\b[Tt]rajector(y|ies)\b`, 'The path a missile or shell flies along.'],
  ['Propulsion', String.raw`\b[Pp]ropulsion\b`, 'What pushes a missile, ship or aircraft forward: its rocket, engine or motor.'],

  /* ---------------- aircraft, radar, drones */
  ['Squadron', String.raw`\b[Ss]quadrons?\b`, 'In the Air Force, a unit of about 16–18 aircraft with their pilots and ground crew.'],
  ['AWACS', String.raw`\bAWACS\b`, 'Airborne Warning and Control System: a plane with a big radar on top that watches the sky for hundreds of km and directs fighters.'],
  ['AEW&C', String.raw`\bAEW&C\b`, 'Airborne early warning and control: a smaller AWACS, e.g. Netra.'],
  ['Force multiplier', String.raw`\b[Ff]orce multipliers?\b`, 'Support aircraft (radar planes, tankers, jammers) that make fighters much more effective.'],
  ['Multirole', String.raw`\b[Mm]ultirole\b`, 'One aircraft that can fight other aircraft and also attack ground targets.'],
  ['Fly-by-wire', String.raw`\b[Ff]ly-by-wire\b`, 'Computers move the aircraft\'s control surfaces based on the pilot\'s inputs, instead of cables and rods.'],
  ['Supercruise', String.raw`\b[Ss]upercruise\b`, 'Flying faster than sound without the fuel-hungry afterburner.'],
  ['Fifth generation', String.raw`\b(fifth|5th)[- ]generation\b`, 'The newest fighters in service: built for stealth, with sensors that merge their data. India has none yet; AMCA is being designed.'],
  ['STOBAR', String.raw`\bSTOBAR\b`, 'Short take-off but arrested recovery: jets take off over a ski-jump ramp and land by catching a wire with a hook. India\'s carriers work this way.'],
  ['CATOBAR', String.raw`\bCATOBAR\b`, 'Catapult take-off, arrested landing: a catapult flings jets off the deck (US and French carriers).'],
  ['RCS', String.raw`\bRCS\b`, 'Radar cross-section: how big an object looks on radar. Stealth aims to make it tiny.'],
  ['AESA', String.raw`\bAESA\b`, 'Active electronically scanned array: a modern radar made of hundreds of tiny transmitters that steer the beam electronically, without moving.'],
  ['Doppler', String.raw`\bDoppler\b`, 'The change in pitch of a wave from a moving object (like a passing siren). Radar uses it to measure speed.'],
  ['Electronic warfare', String.raw`\b[Ee]lectronic warfare\b|\bEW\b`, 'Fighting with radio waves: jamming or fooling enemy radars and radios, and listening to theirs.'],
  ['Jamming', String.raw`\b[Jj]amm(ing|er|ed)\b`, 'Blasting radio noise so an enemy radar, radio or GPS stops working.'],
  ['ECM / ECCM', String.raw`\bECC?M\b`, 'Electronic counter-measures (jamming, decoys) and counter-counter-measures (ways to keep working despite them).'],
  ['ELINT / SIGINT', String.raw`\b(ELINT|SIGINT|COMINT|ESM)\b`, 'Intelligence from listening to enemy signals: radars (ELINT), communications (COMINT), all signals (SIGINT).'],
  ['IRST', String.raw`\bIRST\b`, 'Infrared search and track: a heat camera that finds aircraft without sending out any signal.'],
  ['LPI', String.raw`\bLPI\b`, 'Low probability of intercept: a radar that is hard for the enemy to notice.'],
  ['SAR', String.raw`\bSAR\b`, 'Synthetic aperture radar: radar that makes pictures of the ground through cloud and at night.'],
  ['Sonar', String.raw`\b[Ss]onars?\b`, 'Finding things under water with sound. Active sonar sends a ping; passive sonar only listens.'],
  ['UAV', String.raw`\bUAVs?\b|\bUAS\b`, 'Unmanned aerial vehicle: a drone. UAS = the drone plus its ground station and data link.'],
  ['UCAV', String.raw`\bUCAVs?\b`, 'Unmanned combat aerial vehicle: an armed drone that fires weapons and comes back.'],
  ['MALE / HALE', String.raw`\b(MALE|HALE)\b`, 'Drone classes: medium (or high) altitude, long endurance. Fly for a day or more.'],
  ['Loitering munition', String.raw`\b[Ll]oitering munitions?\b`, 'A "kamikaze drone": it circles over an area, finds a target and crashes into it. Used once.'],
  ['Loyal wingman', String.raw`\b[Ll]oyal wingm[ae]n\b`, 'A drone that flies alongside a piloted fighter and takes orders from it.'],
  ['VTOL', String.raw`\bVTOL\b`, 'Vertical take-off and landing: rises straight up like a helicopter.'],
  ['FPV', String.raw`\bFPV\b`, 'First-person view: a small drone flown through its own camera; armed ones crash into targets.'],
  ['Swarm', String.raw`\b[Ss]warms?\b`, 'Many drones working together as one group.'],
  ['IACCS / Akashteer', String.raw`\b(IACCS|Akashteer)\b`, 'Air-defence networks (IAF and Army) that link radars to weapons so the right weapon fires at each threat.'],
  ['ASW', String.raw`\bASW\b`, 'Anti-submarine warfare: finding and sinking submarines.'],
  ['ISTAR', String.raw`\bISTAR\b`, 'Intelligence, surveillance, target acquisition and reconnaissance: spying from the air to find targets.'],

  /* ---------------- navy */
  ['Destroyer', String.raw`\b[Dd]estroyers?\b`, 'The largest and most heavily armed warship after a carrier (about 7,000 t): defends the fleet from air attack and strikes with missiles.'],
  ['Frigate', String.raw`\b[Ff]rigates?\b`, 'A mid-sized warship (about 4,000–6,700 t), mainly for escorting other ships and hunting submarines.'],
  ['Corvette', String.raw`\b[Cc]orvettes?\b`, 'A small warship (under about 3,500 t) for coastal waters.'],
  ['OPV', String.raw`\bOPVs?\b|\b[Oo]ffshore patrol vessels?\b`, 'Offshore patrol vessel: a lightly armed ship that patrols the sea zone near the coast (EEZ).'],
  ['Displacement', String.raw`\b[Dd]isplacement\b`, 'A ship\'s size: the weight of water it pushes aside, in tonnes. Roughly the ship\'s own weight.'],
  ['Commissioning', String.raw`\b[Cc]ommission(ing|ed)\b`, 'The ceremony where a finished ship joins the Navy, hoists the Navy flag and gets "INS" before its name.'],
  ['Keel laying / launch', String.raw`\b[Kk]eel\b`, 'The keel is a ship\'s backbone. Keel laying starts building; the launch floats the unfinished hull; commissioning comes years later.'],
  ['Blue water', String.raw`\b[Bb]lue[- ]water\b`, 'A navy that can operate far from home for long periods.'],
  ['SSK', String.raw`\bSSKs?\b`, 'A diesel-electric (conventional) attack submarine.'],
  ['SSN', String.raw`\bSSNs?\b`, 'A nuclear-powered attack submarine: a reactor runs it, but it carries normal weapons.'],
  ['SSBN', String.raw`\bSSBNs?\b`, 'A nuclear-powered submarine that carries nuclear ballistic missiles, e.g. INS Arihant.'],
  ['SSGN', String.raw`\bSSGNs?\b`, 'A nuclear-powered submarine that carries many cruise missiles.'],
  ['AIP', String.raw`\bAIP\b`, 'Air-independent propulsion: lets a diesel-electric submarine make power without surfacing for air, so it stays under for 2–3 weeks.'],
  ['Snorkel', String.raw`\b[Ss]norkel(s|ling)?\b`, 'A pipe a submarine raises above the water to breathe air for its diesel engines.'],
  ['Ballast tanks', String.raw`\b[Bb]allast\b`, 'Tanks a submarine fills with sea water to sink and empties with compressed air to rise.'],
  ['Thermocline', String.raw`\b[Tt]hermocline\b`, 'A layer where sea temperature changes sharply. It bends sound, so submarines can hide under it.'],
  ['LPD', String.raw`\bLPDs?\b|\bLanding Platform Docks?\b`, 'Landing platform dock: a large ship that carries troops, tanks and landing boats in a dock that floods.'],
  ['MCMV', String.raw`\bMCMVs?\b|\b[Mm]inesweepers?\b`, 'Mine countermeasure vessel: a ship that finds and destroys sea mines.'],
  ['DSRV', String.raw`\bDSRVs?\b`, 'Deep submergence rescue vehicle: a mini-submarine that rescues crews from a sunk submarine.'],
  ['EEZ', String.raw`\bEEZ\b`, 'Exclusive economic zone: the sea up to 200 nautical miles (370 km) from the coast, where a country owns the fish, oil and gas.'],
  ['Choke point', String.raw`\b[Cc]hoke[- ]points?\b`, 'A narrow sea passage many ships must use, e.g. the Strait of Malacca.'],
  ['Sea denial', String.raw`\b[Ss]ea denial\b`, 'Stopping an enemy from using a sea area, even if you cannot use it freely yourself.'],

  /* ---------------- land */
  ['MBT', String.raw`\bMBTs?\b|\b[Mm]ain battle tanks?\b`, 'Main battle tank: heavy armour and a big gun; the Army\'s main fighting vehicle.'],
  ['IFV', String.raw`\b[Ii]nfantry fighting vehicles?\b|\bIFVs?\b`, 'Infantry fighting vehicle: an armoured vehicle that carries about 8 soldiers and fights with its own cannon and missiles.'],
  ['Howitzer', String.raw`\b[Hh]owitzers?\b`, 'An artillery gun that can fire high over hills as well as straight.'],
  ['Calibre', String.raw`\b[Cc]alibres?\b`, 'The width of a gun\'s barrel or shell, e.g. 155 mm. "155/52" means a 155 mm gun with a barrel 52 times that long.'],
  ['Self-propelled', String.raw`\b[Ss]elf-propelled\b`, 'A gun mounted on its own tracked or wheeled vehicle, so it can drive off after firing.'],
  ['Towed', String.raw`\b[Tt]owed\b`, 'A gun pulled by a truck; it must be unhooked and set up to fire.'],
  ['MBRL', String.raw`\bMBRLs?\b`, 'Multi-barrel rocket launcher: fires many rockets in a few seconds (e.g. Pinaka).'],
  ['ERA', String.raw`\bERA\b`, 'Explosive reactive armour: bricks on a tank that blow outward to break an incoming warhead.'],
  ['LMG', String.raw`\bLMG\b`, 'Light machine gun.'],

  /* ---------------- nuclear, space, cyber, arms control */
  ['Triad', String.raw`\b[Tt]riad\b`, 'Being able to launch nuclear weapons from land (missiles), air (aircraft) and sea (submarines).'],
  ['Second strike', String.raw`\b[Ss]econd strike\b`, 'Being able to hit back after surviving an enemy\'s nuclear attack.'],
  ['No first use', String.raw`\b[Nn]o first use\b`, 'India\'s promise never to be the first to use nuclear weapons.'],
  ['Deterrence', String.raw`\b[Dd]eterr(ence|ent)\b`, 'Stopping an enemy from attacking by making sure the cost to them would be too high.'],
  ['Doctrine', String.raw`\b[Dd]octrine\b`, 'The official rule book for how and when forces or weapons are to be used.'],
  ['CASD', String.raw`\bCASD\b`, 'Continuous at-sea deterrence: always having one nuclear-missile submarine on patrol.'],
  ['GNSS', String.raw`\bGNSS\b`, 'Global navigation satellite system: satellites that tell you where you are (GPS, NavIC…).'],
  ['GEO / GSO / LEO', String.raw`\b(GEO|GSO|LEO|MEO)\b`, 'Orbits. LEO: low, a few hundred km. GEO: 35,786 km above the equator, seems fixed in the sky. GSO: same height, tilted.'],
  ['CBRN', String.raw`\bCBRN\b`, 'Chemical, biological, radiological and nuclear weapons.'],
  ['NSG', String.raw`\bNSG\b(?! \()`, 'Nuclear Suppliers Group: countries that control the sale of nuclear material and technology. India is not a member. (NSG is also the National Security Guard, a commando force.)'],
  ['NPT / CTBT', String.raw`\b(NPT|CTBT)\b`, 'Nuclear treaties: NPT (non-proliferation, 1968) and CTBT (ban on nuclear tests). India has signed neither.'],
  ['SIPRI', String.raw`\bSIPRI\b`, 'Stockholm International Peace Research Institute: publishes standard figures on arms trade and nuclear weapons.'],
]

// ---------------------------------------------------------------- the rest: every other technical word on the page
GLOSSARY.push(
  /* labs, makers and agencies */
  ['INS', String.raw`\bINS(?=\s+[A-Z])`, 'Indian Naval Ship: the prefix of every commissioned Indian warship.'],
  ['INSV', String.raw`\bINSV\b`, 'Indian Naval Sailing Vessel: a Navy sailboat.'],
  ['IAF', String.raw`\bIAF\b`, 'Indian Air Force.'],
  ['LRDE', String.raw`\bLRDE\b`, 'Electronics and Radar Development Establishment, Bengaluru: DRDO\'s radar lab.'],
  ['DRDL', String.raw`\bDRDL\b`, 'Defence Research and Development Laboratory, Hyderabad: DRDO\'s main missile lab.'],
  ['ASL', String.raw`\bASL\b`, 'Advanced Systems Laboratory, Hyderabad: designs the long-range Agni missiles.'],
  ['RCI', String.raw`\bRCI\b`, 'Research Centre Imarat, Hyderabad: missile electronics, navigation and seekers.'],
  ['ADE', String.raw`\bADE\b`, 'Aeronautical Development Establishment, Bengaluru: DRDO\'s drone lab.'],
  ['ADA', String.raw`\bADA\b`, 'Aeronautical Development Agency, Bengaluru: designs Tejas and AMCA.'],
  ['GTRE', String.raw`\bGTRE\b`, 'Gas Turbine Research Establishment, Bengaluru: jet engines (Kaveri).'],
  ['CABS', String.raw`\bCABS\b`, 'Centre for Airborne Systems, Bengaluru: radar planes (Netra).'],
  ['CAIR', String.raw`\bCAIR\b`, 'Centre for Artificial Intelligence and Robotics, Bengaluru.'],
  ['NSTL', String.raw`\bNSTL\b`, 'Naval Science and Technological Laboratory, Visakhapatnam: torpedoes.'],
  ['NPOL', String.raw`\bNPOL\b`, 'Naval Physical and Oceanographic Laboratory, Kochi: sonars.'],
  ['NMRL', String.raw`\bNMRL\b`, 'Naval Materials Research Laboratory, Ambernath: naval materials and the fuel-cell AIP.'],
  ['ARDE', String.raw`\bARDE\b`, 'Armament Research and Development Establishment, Pune: guns and rockets.'],
  ['HEMRL', String.raw`\bHEMRL\b`, 'High Energy Materials Research Laboratory, Pune: explosives and rocket fuels.'],
  ['TBRL', String.raw`\bTBRL\b`, 'Terminal Ballistics Research Laboratory, Chandigarh: tests what explosives and bullets do on impact.'],
  ['CVRDE', String.raw`\bCVRDE\b`, 'Combat Vehicles Research and Development Establishment, Avadi (Chennai): tanks.'],
  ['DRDE', String.raw`\bDRDE\b`, 'Defence Research and Development Establishment, Gwalior: protection against chemical and biological weapons.'],
  ['DIHAR', String.raw`\bDIHAR\b`, 'Defence Institute of High Altitude Research, Leh: growing food for troops at high altitude.'],
  ['DIPAS / INMAS', String.raw`\b(DIPAS|INMAS)\b`, 'DIPAS: Defence Institute of Physiology and Allied Sciences. INMAS: Institute of Nuclear Medicine and Allied Sciences. Both in Delhi.'],
  ['DMRL', String.raw`\bDMRL\b`, 'Defence Metallurgical Research Laboratory, Hyderabad: special metals.'],
  ['CHESS', String.raw`\bCHESS\b`, 'Centre for High Energy Systems and Sciences, Hyderabad: DRDO\'s laser-weapon lab.'],
  ['HVF', String.raw`\bHVF\b`, 'Heavy Vehicles Factory, Avadi: builds tanks.'],
  ['AVNL / AWEIL', String.raw`\b(AVNL|AWEIL)\b`, 'Two of the 7 companies made from the old ordnance factories: Armoured Vehicles Nigam Ltd (tanks) and Advanced Weapons and Equipment India Ltd (guns).'],
  ['BEML / MIDHANI', String.raw`\b(BEML|MIDHANI)\b`, 'Government companies: BEML (heavy vehicles) and Mishra Dhatu Nigam (special alloys).'],
  ['BARC', String.raw`\bBARC\b`, 'Bhabha Atomic Research Centre, Mumbai: India\'s main nuclear research centre.'],
  ['ISRO', String.raw`\bISRO\b`, 'Indian Space Research Organisation.'],
  ['NTRO', String.raw`\bNTRO\b`, 'National Technical Research Organisation: technical intelligence (satellites, signals), under the National Security Adviser.'],
  ['DSRO', String.raw`\bDSRO\b`, 'Defence Space Research Organisation: the research arm of the Defence Space Agency.'],
  ['ITR', String.raw`\bITR\b`, 'Integrated Test Range, Chandipur (Odisha): DRDO\'s missile test site.'],
  ['IAI / TKMS / MBDA / BAE / HDW', String.raw`\b(IAI|TKMS|MBDA|BAE|HDW)\b`, 'Foreign defence companies: Israel Aerospace Industries, ThyssenKrupp Marine Systems (German submarines; HDW is its yard), MBDA (European missiles), BAE Systems (UK).'],
  ['NSG (force)', String.raw`NSG(?= \(1984\))`, 'National Security Guard: the commando force for counter-terrorism ("Black Cats").'],
  ['BSF / ITBP / SSB', String.raw`\b(BSF|ITBP|SSB)\b`, 'Border guards under the Home Ministry: Border Security Force (Pakistan, Bangladesh), Indo-Tibetan Border Police (China), Sashastra Seema Bal (Nepal, Bhutan).'],
  ['CRPF / CISF', String.raw`\b(CRPF|CISF)\b`, 'Central Reserve Police Force (internal security) and Central Industrial Security Force (airports, industry, metros).'],
  ['NCC / BRO', String.raw`\b(NCC|BRO)\b`, 'National Cadet Corps (student cadets) and Border Roads Organisation (builds roads in border areas).'],
  ['ARTRAC', String.raw`\bARTRAC\b`, 'Army Training Command, Shimla.'],
  ['ACM', String.raw`\bACM\b`, 'Air Chief Marshal: the rank of the Air Force chief.'],
  ['GoM', String.raw`\bGoM\b`, 'Group of Ministers.'],
  ['NSA', String.raw`\bNSA\b(?!-)`, 'National Security Adviser: the PM\'s top adviser on security.'],
  ['CERT-In', String.raw`\bCERT-In\b`, 'Indian Computer Emergency Response Team: the national agency that handles cyber attacks.'],
  ['NCIIPC', String.raw`\bNCIIPC\b`, 'National Critical Information Infrastructure Protection Centre: protects the computer systems that run power, banking, telecom and so on.'],
  ['I4C', String.raw`\bI4C\b`, 'Indian Cyber Crime Coordination Centre, under the Home Ministry.'],
  ['MeitY', String.raw`\bMeitY\b`, 'Ministry of Electronics and Information Technology.'],

  /* buying and industry */
  ['DAP', String.raw`\bDAP\b`, 'Defence Acquisition Procedure: the rule book for how the forces buy equipment.'],
  ['iDEX / ADITI', String.raw`\b(iDEX|ADITI)\b`, 'Schemes that fund start-ups and small firms to build defence technology (iDEX: Innovations for Defence Excellence).'],
  ['SRIJAN / DTIS', String.raw`\b(SRIJAN|DTIS)\b`, 'SRIJAN: a portal listing imported items Indian firms can make. DTIS: money to build testing facilities.'],
  ['PLI', String.raw`\bPLI\b`, 'Production-linked incentive: the government pays firms a bonus on what they make in India.'],
  ['FDI', String.raw`\bFDI\b`, 'Foreign direct investment: a foreign company owning a share of an Indian business.'],
  ['PSU', String.raw`\bPSUs?\b`, 'Public sector undertaking: a government-owned company.'],
  ['MSME', String.raw`\bMSMEs?\b`, 'Micro, small and medium enterprises.'],
  ['IP', String.raw`\bIP\b`, 'Intellectual property: ownership of designs and know-how.'],
  ['R&D', String.raw`R&D`, 'Research and development.'],
  ['MoU', String.raw`\bMoU\b`, 'Memorandum of understanding: a written agreement to cooperate, usually not legally binding.'],
  ['Offsets', String.raw`\b[Oo]ffsets?\b`, 'A rule that a foreign seller must spend part of the deal\'s value in India.'],
  ['Capital / revenue budget', String.raw`\b([Cc]apital|[Rr]evenue) budget\b`, 'Capital: money for new equipment and buildings. Revenue: running costs such as salaries, fuel and repairs.'],
  ['Strategic Partnership model', String.raw`\bStrategic Partnership model\b`, 'A 2017 policy: an Indian private firm teams up with a foreign maker to build big platforms (submarines, fighters) in India.'],

  /* partnerships and treaties */
  ['GSOMIA / LEMOA / COMCASA / BECA', String.raw`\b(GSOMIA|LEMOA|COMCASA|BECA)\b`, 'The four India–US "foundational" agreements: protecting shared military secrets (GSOMIA), using each other\'s bases for fuel and repairs (LEMOA), secure communications (COMCASA) and sharing map and satellite data (BECA).'],
  ['SOSA', String.raw`\bSOSA\b`, 'Security of Supply Arrangement (India–US, 2024): each side helps the other get defence goods quickly in a crisis.'],
  ['RELOS / MLSA / RPSS', String.raw`\b(RELOS|MLSA|RPSS)\b`, 'Logistics agreements with Russia, Australia and Japan: fuel, repairs and supplies at each other\'s bases, paid for each time.'],
  ['MDP / STA-1', String.raw`\b(MDP|STA-1)\b`, 'US labels for India: Major Defence Partner (2016) and Strategic Trade Authorisation tier 1 (2018), which make US high-tech exports to India easier.'],
  ['FMS / DCS / DSCA', String.raw`\b(FMS|DCS|DSCA)\b`, 'Two ways to buy US arms: Foreign Military Sales (government to government, run by the DSCA) and Direct Commercial Sales (from the company).'],
  ['iCET / TRUST / INDUS-X', String.raw`\b(iCET|TRUST|INDUS-X)\b`, 'India–US technology partnerships (critical technologies, defence start-ups).'],
  ['2+2', String.raw`2\+2`, 'Talks where the foreign and defence ministers of two countries meet together.'],
  ['IONS / IFC-IOR', String.raw`\b(IONS|IFC-IOR)\b`, 'IONS: a forum of Indian Ocean navies started by India (2008). IFC-IOR: India\'s centre in Gurugram that shares information on shipping in the Indian Ocean.'],
  ['SAGAR / MAHASAGAR', String.raw`\b(MAHASAGAR|SAGAR)\b`, 'India\'s Indian Ocean policy: Security and Growth for All in the Region (2015), widened to MAHASAGAR in 2025.'],
  ['CWC / BWC / OPCW', String.raw`\b(CWC|BWC|OPCW)\b`, 'The Chemical Weapons Convention and Biological Weapons Convention ban those weapons; the OPCW (The Hague) checks the chemical ban.'],
  ['CCW', String.raw`\bCCW\b`, 'Convention on Certain Conventional Weapons: limits cruel weapons such as blinding lasers; killer robots are debated here.'],
  ['IAEA', String.raw`\bIAEA\b`, 'International Atomic Energy Agency, Vienna: checks that nuclear material is used peacefully.'],
  ['TPNW / PTBT / FMCT', String.raw`\b(TPNW|PTBT|FMCT)\b`, 'Nuclear treaties: ban on nuclear weapons (TPNW, 2017), ban on tests except underground (PTBT, 1963), and a proposed stop to making bomb material (FMCT).'],
  ['INF / START', String.raw`\b(INF|New START|START)\b`, 'US–Russia treaties: INF banned 500–5,500 km land-based missiles (1987–2019); New START capped deployed nuclear warheads (ended 2026).'],
  ['CoCom / HCoC / OECD', String.raw`\b(COCOM|CoCom|HCoC|OECD)\b`, 'CoCom: the Western Cold War export-control group (Wassenaar replaced it). HCoC: a code of conduct against the spread of ballistic missiles. OECD: a club of rich economies.'],
  ['AUKUS', String.raw`\bAUKUS\b`, 'Australia–UK–US pact (2021) to give Australia nuclear-powered submarines.'],
  ['Wassenaar / Australia Group', String.raw`\b(Wassenaar( Arrangement)?|Australia Group)\b`, 'Export-control clubs: Wassenaar for conventional arms and dual-use goods, the Australia Group for chemical and biological materials. India is in both.'],
  ['Regime', String.raw`\bregimes?\b`, 'An informal group of countries that agree on rules; not a binding treaty.'],
  ['Interoperability', String.raw`\b[Ii]nteroperability\b`, 'Forces of different countries or services being able to work together: same procedures, compatible radios.'],

  /* named programmes and systems */
  ['LR-AShM', String.raw`\bLR-AShM\b`, 'Long Range Anti-Ship Missile: India\'s hypersonic glide missile against ships.'],
  ['HSTDV', String.raw`\bHSTDV\b`, 'Hypersonic Technology Demonstrator Vehicle: DRDO\'s scramjet test vehicle.'],
  ['ATAGS', String.raw`\bATAGS\b`, 'Advanced Towed Artillery Gun System: India\'s 155 mm towed gun.'],
  ['MPATGM', String.raw`\bMPATGM\b`, 'Man-Portable Anti-Tank Guided Missile: carried and fired by soldiers.'],
  ['VL-SRSAM', String.raw`\bVL-SRSAM\b`, 'Vertical-Launch Short-Range Surface-to-Air Missile, for warships.'],
  ['IADWS', String.raw`\bIADWS\b`, 'Integrated Air Defence Weapon System: QRSAM, VSHORADS and a laser under one command.'],
  ['AMCA', String.raw`\bAMCA\b`, 'Advanced Medium Combat Aircraft: India\'s planned stealth fighter.'],
  ['LCH / LUH / ALH / IMRH', String.raw`\b(LCH|LUH|ALH|IMRH)\b`, 'HAL helicopters: Light Combat (Prachand), Light Utility, Advanced Light (Dhruv), Indian Multi-Role (planned).'],
  ['HTT-40 / HJT-36', String.raw`\b(HTT-40|HJT-36)\b`, 'HAL trainers: Hindustan Turbo Trainer (propeller, basic) and Hindustan Jet Trainer (intermediate).'],
  ['TEDBF / MWF / MRFA', String.raw`\b(TEDBF|MWF|MRFA)\b`, 'Fighter projects: Twin-Engine Deck-Based Fighter (for carriers), Medium Weight Fighter (Tejas Mk-2), Multi-Role Fighter Aircraft (114 jets to buy).'],
  ['GCAP / FCAS', String.raw`\b(GCAP|FCAS)\b`, 'Sixth-generation fighter programmes: GCAP (UK–Japan–Italy) and FCAS (France–Germany–Spain).'],
  ['FRCV / FICV', String.raw`\b(FRCV|FICV)\b`, 'Future Ready Combat Vehicle (the next tank) and Future Infantry Combat Vehicle (the next IFV).'],
  ['WhAP / ALSV', String.raw`\b(WhAP|ALSV)\b`, 'Wheeled Armoured Platform and Armoured Light Specialist Vehicle: armoured vehicles on wheels.'],
  ['NAMICA', String.raw`\bNAMICA\b`, 'Nag Missile Carrier: a tracked vehicle that launches Nag anti-tank missiles.'],
  ['SAMHO', String.raw`\bSAMHO\b`, 'DRDO anti-tank missile fired through the Arjun tank\'s gun barrel.'],
  ['LRGR', String.raw`\bLRGR\b`, 'Long Range Guided Rocket for the Pinaka launcher.'],
  ['LRGB / SAAW', String.raw`\b(LRGB|SAAW)\b`, 'Glide bombs that fly to the target on wings: Long-Range Glide Bomb (Gaurav) and Smart Anti-Airfield Weapon.'],
  ['ULPGM', String.raw`\bULPGM\b`, 'UAV-Launched Precision Guided Missile: a small missile fired from a drone.'],
  ['NASM', String.raw`\bNASM\b`, 'Naval Anti-Ship Missile (SR = short range, MR = medium range).'],
  ['SMART', String.raw`\bSMART\b`, 'Supersonic Missile Assisted Release of Torpedo: a missile carries a torpedo far out and drops it near a submarine.'],
  ['ITCM / LRLACM', String.raw`\b(ITCM|LRLACM)\b`, 'Indian cruise missiles: Indigenous Technology Cruise Missile and Long Range Land Attack Cruise Missile.'],
  ['NGARM', String.raw`\bNGARM\b`, 'New Generation Anti-Radiation Missile (Rudram).'],
  ['LRTR', String.raw`\bLRTR\b`, 'Long Range Tracking Radar (Swordfish) for ballistic missile defence.'],
  ['PAD / PDV / AAD / AD-1', String.raw`\b(PAD|PDV|AAD|AD-1|AD-2)\b`, 'India\'s missile-defence interceptors: Prithvi Air Defence and Prithvi Defence Vehicle (above the air), Advanced Air Defence (inside it), AD-1/AD-2 (Phase II).'],
  ['ERADS', String.raw`\bERADS\b`, 'Extended Range Air Defence System (Project Kusha): India\'s own long-range SAM.'],
  ['LRSAM', String.raw`\bLRSAM\b`, 'Long-range surface-to-air missile: the Navy\'s name for Barak-8.'],
  ['ASW-SWC', String.raw`\bASW-SWC\b`, 'Anti-Submarine Warfare Shallow Water Craft: small ships that hunt submarines close to the coast.'],
  ['NGMV / NGOPV / NGC', String.raw`\b(NGMV|NGOPV|NGC)\b`, 'Next-generation missile vessels, offshore patrol vessels and corvettes: new Navy ships on order or planned.'],
  ['DSV', String.raw`\bDSV\b`, 'Diving support vessel: supports deep-sea divers and submarine rescue.'],
  ['IAC-1', String.raw`\bIAC-1\b`, 'Indigenous Aircraft Carrier-1: INS Vikrant.'],
  ['SVL', String.raw`\bSVL\b`, 'Survey Vessel (Large): ships that map the seabed.'],
  ['ATV', String.raw`\bATV\b`, 'Advanced Technology Vessel: the code name of the Arihant nuclear submarine project.'],
  ['SBC', String.raw`\bSBC\b|\bShip Building Centre\b`, 'Ship Building Centre, Visakhapatnam: the secret yard that builds nuclear submarines.'],
  ['HUMSA-NG / USHUS', String.raw`\b(HUMSA-NG|USHUS)\b`, 'Indian sonars: hull-mounted sonar for ships (HUMSA-NG) and for submarines (USHUS).'],
  ['CATS / SWiFT', String.raw`\b(CATS|SWiFT)\b`, 'CATS: HAL\'s Combined Air Teaming System (drones that fly with fighters). SWiFT: a small stealth flying-wing test drone.'],
  ['INSAS', String.raw`\bINSAS\b`, 'Indian Small Arms System: the old Indian rifle family.'],
  ['SVD / AGL', String.raw`\b(SVD|AGL)\b`, 'SVD: Dragunov sniper rifle. AGL: automatic grenade launcher.'],
  ['THAAD / PAC-3 / SM-3', String.raw`\b(THAAD|PAC-3|SM-3)\b`, 'US missile-defence interceptors: THAAD (Terminal High Altitude Area Defense), Patriot PAC-3 (lower tier) and SM-3 (from ships).'],
  ['FOBS', String.raw`\bFOBS\b`, 'Fractional Orbital Bombardment System: a warhead sent partly round the Earth in orbit, so it can arrive from any direction.'],
  ['HCM', String.raw`\bHCM\b`, 'Hypersonic cruise missile: powered by a scramjet all the way.'],
  ['DEW', String.raw`\bDEWs?\b|\b[Dd]irected[- ]energy\b`, 'Directed-energy weapon: a laser or microwave beam that damages the target instead of a bullet or missile.'],
  ['RTG', String.raw`\bRTG\b`, 'Radioisotope thermoelectric generator: turns heat from radioactive decay into electricity; powers deep-space probes.'],
  ['QKD', String.raw`\bQKD\b`, 'Quantum key distribution: sharing secret codes with particles of light; any spying disturbs them and is noticed.'],
  ['KALI / DURGA', String.raw`\b(KALI|DURGA(-II)?)\b`, 'Indian beam-weapon research: KALI (BARC\'s electron-beam machine) and DURGA (DRDO\'s high-power laser programme).'],
  ['RDX / HMX / CL-20', String.raw`\b(RDX|HMX|CL-20|PETN|TATB|LLM-105|TNT)\b`, 'Explosive chemicals. TNT is the yardstick; RDX is the main military explosive; HMX and CL-20 are more powerful; TATB and LLM-105 are "insensitive", hard to set off by accident.'],

  /* technical words */
  ['GPS / GLONASS / BeiDou / Galileo', String.raw`\b(GPS|GLONASS|BeiDou|Galileo)\b`, 'Satellite navigation systems of the US, Russia, China and the EU. Each covers the whole world.'],
  ['NavIC / IRNSS', String.raw`\b(NavIC|IRNSS)\b`, 'Navigation with Indian Constellation (also called IRNSS): India\'s own regional satellite navigation, covering India and about 1,500 km around.'],
  ['QZSS', String.raw`\bQZSS\b`, 'Japan\'s regional satellite navigation system (Michibiki).'],
  ['GAGAN / WAAS / EGNOS / MSAS', String.raw`\b(GAGAN|WAAS|EGNOS|MSAS)\b`, 'Systems that correct GPS errors, e.g. for aircraft landings: India (GAGAN), US (WAAS), Europe (EGNOS), Japan (MSAS).'],
  ['NVS', String.raw`\bNVS(-0\d)?\b`, 'NavIC\'s second-generation satellites.'],
  ['GSAT / RISAT / EMISAT', String.raw`\b(GSAT-7[AR]?|RISAT|EMISAT|CMS-03)\b`, 'Indian satellites: GSAT-7 series for military communication, RISAT for radar imaging, EMISAT for picking up enemy radar signals.'],
  ['NISAR', String.raw`\bNISAR\b`, 'NASA–ISRO radar imaging satellite.'],
  ['SBS-3', String.raw`\bSBS-3\b`, 'Space-Based Surveillance Phase 3: 52 spy satellites approved in 2024.'],
  ['VHF / UHF', String.raw`\b(VHF|UHF)\b`, 'Very and ultra high frequency: long radio waves (up to metres long). They see far and catch stealth jets, but not precisely.'],
  ['GHz / MHz', String.raw`\b(GHz|MHz)\b`, 'Units of frequency: how many times a radio wave vibrates each second (a GHz is a billion times).'],
  ['VLF / ELF', String.raw`\b(VLF|ELF)\b`, 'Very and extremely low frequency radio: very long waves, the only ones that reach a little way under the sea; used to talk to submarines.'],
  ['IR', String.raw`\bIR\b`, 'Infrared: heat radiation, invisible to the eye.'],
  ['RF', String.raw`\bRF\b`, 'Radio frequency: radio signals.'],
  ['PESA', String.raw`\bPESA\b`, 'Passive electronically scanned array: an older radar that steers its beam electronically but has one big transmitter.'],
  ['ISAR', String.raw`\bISAR\b`, 'Inverse synthetic aperture radar: makes a radar picture of a moving ship or plane.'],
  ['LIDAR', String.raw`\bLIDAR\b`, 'Like radar, but with laser light.'],
  ['GaN', String.raw`\bGaN\b`, 'Gallium nitride: a material for powerful, efficient radar transmitters.'],
  ['RAM', String.raw`\bRAM\b|\b[Rr]adar-absorbing material\b`, 'Radar-absorbing material: coatings that soak up radar waves and turn them into heat.'],
  ['DIRCM', String.raw`\bDIRCM\b`, 'Directional infrared counter-measures: a laser that blinds a heat-seeking missile coming at an aircraft.'],
  ['IFF', String.raw`\bIFF\b`, 'Identification friend or foe: a radio code check so you don\'t shoot your own aircraft.'],
  ['INS (navigation)', String.raw`(?<=\()INS(?=\))|\b[Ii]nertial\b`, 'Inertial navigation: gyroscopes and accelerometers sense every turn and push, so the missile knows where it is without outside signals.'],
  ['RLG / FOG', String.raw`\b(RLG|FOG)\b|\b[Rr]ing-laser\b`, 'Ring-laser gyro and fibre-optic gyro: very accurate rotation sensors that use light, for inertial navigation.'],
  ['Gyroscope', String.raw`\b[Gg]yro(scope)?s?\b`, 'A sensor that measures turning.'],
  ['Accelerometer', String.raw`\b[Aa]ccelerometers?\b`, 'A sensor that measures speeding up and slowing down.'],
  ['TERCOM / DSMAC', String.raw`\b(TERCOM|DSMAC)\b`, 'Cruise missile navigation by matching the ground below with stored maps: terrain heights (TERCOM) or camera pictures (DSMAC).'],
  ['LOBL / LOAL', String.raw`\b(LOBL|LOAL)\b`, 'Lock-on before launch / after launch: whether the missile sees the target before it is fired or finds it in flight.'],
  ['Semi-active', String.raw`\b[Ss]emi-active\b`, 'The missile homes on radar or laser energy that someone else is shining on the target.'],
  ['Beam-riding', String.raw`\b[Bb]eam-riding\b`, 'The missile flies along a radar or laser beam pointed at the target.'],
  ['Trilateration', String.raw`\b[Tt]rilateration\b`, 'Working out your position from your distances to three known points.'],
  ['Atomic clock', String.raw`\b[Aa]tomic clocks?\b`, 'An extremely accurate clock; navigation satellites need them because a billionth of a second of error is 30 cm on the ground.'],
  ['Flight phases', String.raw`\b([Bb]oost|[Mm]idcourse|[Tt]erminal) phase\b`, 'Stages of a ballistic missile\'s flight: boost (rocket burning), midcourse (coasting, often in space), terminal (falling onto the target).'],
  ['Re-entry', String.raw`\b[Rr]e-entry\b`, 'A warhead coming back from space into the air, very fast and very hot.'],
  ['Kármán line', String.raw`\bKármán line\b`, 'The usual edge of space, 100 km up.'],
  ['Staging', String.raw`\b[Ss]taging\b|\b\d stages?\b|\bpost-boost\b`, 'Rockets are built in sections (stages), each with its own motor, dropped when empty so the rest flies farther.'],
  ['Solid / liquid fuel', String.raw`\b([Ss]olid|[Ll]iquid)(-fuel| fuel| propellant)\b`, 'Solid fuel is cast into the rocket and is ready in minutes; liquid fuel is pumped from tanks and can be throttled, but needs fuelling before launch.'],
  ['Oxidiser', String.raw`\b[Oo]xidi[sz]er\b`, 'The chemical that supplies oxygen so rocket fuel can burn without air.'],
  ['Jet engines', String.raw`\b([Tt]urbojets?|[Tt]urbofans?|[Tt]urboprops?|[Tt]urboshafts?)\b`, 'Turbojet: all the air goes through the hot core. Turbofan: a big fan also pushes air round the core, more efficient. Turboprop and turboshaft: the engine turns a propeller or a rotor.'],
  ['Afterburner', String.raw`\b[Aa]fterburners?\b`, 'Extra fuel sprayed into a jet\'s exhaust for a burst of thrust; it uses fuel very fast.'],
  ['Thrust', String.raw`\b[Tt]hrust\b|\bkN\b`, 'The push an engine gives, measured in kilonewtons (kN).'],
  ['Airframe', String.raw`\b[Aa]irframes?\b`, 'The body and wings of an aircraft or missile, without the engine.'],
  ['Avionics', String.raw`\b[Aa]vionics\b`, 'The electronics of an aircraft: radar, navigation, displays, computers.'],
  ['Canards', String.raw`\b[Cc]anards?\b`, 'Small wings near the nose that help steer.'],
  ['Proximity fuze', String.raw`\b[Pp]roximity fuzes?\b`, 'A sensor that sets off a warhead as it passes close to the target, so it need not hit directly.'],
  ['Hit-to-kill', String.raw`\b[Hh]it-to-kill\b`, 'Destroying a missile by ramming it directly, with no explosive.'],
  ['Top attack', String.raw`\b[Tt]op attack\b`, 'An anti-tank missile that climbs and dives onto the tank\'s thin roof.'],
  ['Tandem warhead', String.raw`\b[Tt]andem (warhead|charge)s?\b`, 'Two charges one after the other: the first sets off the reactive armour, the second pierces the tank.'],
  ['Shaped charge', String.raw`\b[Ss]haped charges?\b`, 'An explosive shaped to focus its blast into a thin jet that pierces armour.'],
  ['Decoy', String.raw`\b[Dd]ecoys?\b`, 'A fake target that fools enemy sensors.'],
  ['Chaff / flares', String.raw`\b([Cc]haff|[Ff]lares)\b`, 'Chaff: clouds of metal strips that confuse radar. Flares: hot burning decoys that pull away heat-seeking missiles.'],
  ['Clutter', String.raw`\b[Cc]lutter\b`, 'Unwanted radar echoes from the ground, sea or rain.'],
  ['Look-down/shoot-down', String.raw`\b[Ll]ook-down\/shoot-down\b`, 'A fighter radar that can spot and attack low-flying aircraft against the ground below.'],
  ['Ionosphere', String.raw`\b[Ii]onosphere\b`, 'An electrically charged layer high in the air that reflects some radio waves.'],
  ['Metamaterials', String.raw`\b[Mm]etamaterials?\b`, 'Man-made materials with tiny patterns that bend or absorb waves in ways no natural material can.'],
  ['Ferrite', String.raw`\b[Ff]errite\b`, 'An iron-based ceramic that absorbs radar energy.'],
  ['Pressure hull', String.raw`\b[Pp]ressure hull\b`, 'The inner, very strong hull of a submarine that holds the crew and resists deep-sea pressure.'],
  ['Hydroplanes', String.raw`\b[Hh]ydroplanes\b`, 'Small fins on a submarine that steer it up and down.'],
  ['Buoyancy', String.raw`\b([Nn]eutral )?[Bb]uoyancy\b`, 'Buoyancy is the upward push of water. Neutral buoyancy: the submarine weighs exactly as much as the water it pushes aside, so it neither sinks nor rises.'],
  ['Periscope / optronic mast', String.raw`\b([Pp]eriscopes?|[Oo]ptronic mast)\b`, 'Ways a submarine looks above the water: a tube of mirrors, or a camera on a mast.'],
  ['Towed array', String.raw`\b[Tt]owed[- ]arrays?\b`, 'A long line of underwater microphones pulled behind a ship to listen for submarines.'],
  ['Sonobuoy', String.raw`\b[Ss]onobuoys?\b`, 'A floating sonar dropped from an aircraft that radios back what it hears.'],
  ['Dipping sonar', String.raw`\b[Dd]ipping sonar\b`, 'A sonar a helicopter lowers into the sea on a cable.'],
  ['MAD', String.raw`\bMAD\b`, 'Magnetic anomaly detector: senses the disturbance a submarine\'s steel hull makes in the Earth\'s magnetism.'],
  ['Anechoic tiles', String.raw`\b[Aa]nechoic\b`, 'Rubber tiles on a submarine that soak up enemy sonar pings and muffle its own noise.'],
  ['Degaussing', String.raw`\b[Dd]egaussing\b`, 'Cancelling a ship\'s magnetism with electric coils, against magnetic mines and detectors.'],
  ['Cavitation', String.raw`\b[Cc]avitation\b`, 'Bubbles a fast propeller makes; they pop noisily and give a submarine away.'],
  ['Pump-jet', String.raw`\b[Pp]ump-jets?\b`, 'An enclosed propeller that is quieter than an open one.'],
  ['Pressurised water reactor', String.raw`\b[Pp]ressuri[sz]ed water reactor\b`, 'A nuclear reactor in which water under high pressure carries the heat away; the usual type in submarines.'],
  ['Fuel cell', String.raw`\bPEM\b|\b[Ff]uel[- ]cells?\b`, 'A device that makes electricity silently by combining hydrogen and oxygen, giving only water.'],
  ['MESMA / Stirling', String.raw`\b(MESMA|Stirling)\b`, 'Types of AIP: a closed steam turbine (MESMA, French) and an engine burning diesel with stored oxygen (Stirling, Swedish).'],
  ['SSP', String.raw`\bSSP\b`, 'US symbol for a non-nuclear submarine with AIP.'],
  ['SUT', String.raw`\bSUT\b`, 'Surface and Underwater Target: a German heavyweight torpedo.'],
  ['Torpedo', String.raw`\b[Tt]orpedo(es)?\b`, 'An underwater missile that runs through the water to hit ships or submarines. Heavyweight ones are fired from ships and submarines; lightweight ones are dropped from helicopters and aircraft.'],
  ['Knots', String.raw`\bknots\b`, 'Speed at sea: 1 knot = 1 nautical mile (1.85 km) per hour.'],
  ['Fission / fusion', String.raw`\b([Ff]ission|[Ff]usion)\b`, 'Fission: splitting heavy atoms (uranium, plutonium), the atom bomb. Fusion: joining light hydrogen atoms, the far stronger hydrogen bomb.'],
  ['Thermonuclear', String.raw`\b[Tt]hermonuclear\b`, 'A hydrogen (fusion) bomb, set off by a fission bomb inside it.'],
  ['Enriched uranium', String.raw`\b([Ee]nrich(ed|ment))\b`, 'Uranium with a higher share of the U-235 type: under 20% for power reactors, about 90% for bombs.'],
  ['Isotope', String.raw`\b[Ii]sotopes?\b|\b(U-235|Pu-239|Pu-238)\b`, 'Forms of the same element with different weights. U-235 and Pu-239 split easily, so they fuel bombs and reactors.'],
  ['Kiloton', String.raw`\b[Kk]ilotons?\b|\bkt\b`, 'Explosive power equal to 1,000 tonnes of TNT. Hiroshima was about 15 kilotons.'],
  ['Yield', String.raw`\b[Yy]ield\b`, 'The explosive power of a nuclear weapon.'],
  ['Counterforce / countervalue', String.raw`\b([Cc]ounterforce|[Cc]ountervalue)\b`, 'Nuclear targets: the enemy\'s weapons (counterforce) or its cities (countervalue).'],
  ['First strike', String.raw`\b[Ff]irst strike\b`, 'A surprise nuclear attack meant to destroy the enemy\'s weapons before they can be used.'],
  ['Credible minimum deterrence', String.raw`\b[Cc]redible minimum deterrence\b`, 'Keeping just enough nuclear weapons, safe enough from attack, that no one dares strike first.'],
  ['Deflagrate / detonate', String.raw`\b([Dd]eflagrat\w*|[Dd]etonat(e|es|ion))\b`, 'Deflagrate: burn very fast and push (gunpowder). Detonate: explode with a shock wave faster than sound that shatters (TNT).'],
  ['Detonator', String.raw`\b[Dd]etonators?\b|\b[Pp]rimary explosives?\b`, 'A small, sensitive charge that sets off the main explosive.'],
  ['Insensitive', String.raw`\b[Ii]nsensitive\b`, 'Explosives that do not go off from fire, bullets or a fall, only from a proper detonator.'],
  ['Propellant', String.raw`\b[Pp]ropellants?\b`, 'The fuel that pushes a rocket or shell.'],
  ['Thermobaric', String.raw`\b[Tt]hermobaric\b`, 'A weapon that uses oxygen from the air to make a long, very hot blast.'],
  ['Bunker-buster', String.raw`\b[Bb]unker-busters?\b`, 'A heavy bomb that digs deep before exploding, to destroy underground targets.'],
  ['Nerve agent', String.raw`\b[Nn]erve agents?\b`, 'Poisons that stop the nerves working (sarin, VX, Novichok).'],
  ['Dual-capable', String.raw`\b[Dd]ual-capable\b`, 'Can carry either a normal or a nuclear warhead.'],
  ['Dual-use', String.raw`\b[Dd]ual-use\b`, 'Goods or technology with both civilian and military uses.'],
  ['Sea-skimming', String.raw`\b[Ss]ea-skimming\b|\b[Tt]errain-hugging\b`, 'Flying a few metres above the sea or ground to hide below the radar.'],
  ['Radar horizon', String.raw`\b[Rr]adar horizon\b`, 'Because the Earth curves, a radar cannot see things flying low beyond a certain distance.'],
  ['Kill chain', String.raw`\b[Kk]ill chain\b`, 'The steps from spotting a target to destroying it: detect, track, identify, decide, engage, check.'],
  ['Platform', String.raw`\b[Pp]latforms?\b`, 'Whatever carries the weapons: a ship, aircraft, vehicle or submarine.'],
  ['Strategic / tactical', String.raw`\b([Ss]trategic|[Tt]actical)\b`, 'Strategic: affects a whole war or country (e.g. nuclear forces). Tactical: used on the battlefield.'],
  ['Conventional', String.raw`\b[Cc]onventional(ly)?\b`, 'Non-nuclear: ordinary explosives or, for submarines, diesel-electric power.'],
  ['Sanctioned strength', String.raw`\b[Ss]anctioned\b`, 'The number the government has approved, not the number actually in service.'],
  ['Decommissioned', String.raw`\b[Dd]ecommission(ed|ing)?\b`, 'Formally retired from service.'],
  ['Amphibious', String.raw`\b[Aa]mphibious\b`, 'Landing troops from the sea onto a shore.'],
  ['AI', String.raw`\bAI\b`, 'Artificial intelligence: computers doing tasks that need judgement.'],
  ['VVIP', String.raw`\bV?VIP\b`, 'Very (very) important persons: the President, Vice-President and PM.'],
  ['IPKF', String.raw`\bIPKF\b`, 'Indian Peace Keeping Force sent to Sri Lanka (1987–90).'],
  ['PoK', String.raw`\bPoK\b`, 'Pakistan-occupied Kashmir.'],
  ['ISO Act', String.raw`\bISO Act\b`, 'Inter-Services Organisations Act (2023): the commander of a joint unit can discipline soldiers, sailors and airmen alike.'],
  ['PYQ', String.raw`\bPYQs?\b`, 'Previous year question from the UPSC Prelims papers.'],
  ['SMB / EternalBlue', String.raw`\b(SMB|EternalBlue)\b`, 'SMB: the way Windows computers share files. EternalBlue: a stolen US spy-agency hacking tool for SMB, used by the WannaCry ransomware.'],
  ['Ransomware', String.raw`\b[Rr]ansomware\b`, 'Malware that locks your files and demands money to unlock them.'],
  ['Spyware', String.raw`\b[Ss]pyware\b`, 'Software that secretly watches a phone or computer.'],
  ['Zero-day / APT / DDoS', String.raw`\b([Zz]ero-day|APT|DDoS)\b`, 'Zero-day: a flaw the maker does not yet know about. APT: a long, hidden hacking campaign, usually by a state. DDoS: flooding a website with traffic from many hacked devices.'],
  ['Botnet', String.raw`\b[Bb]otnets?\b`, 'An army of hacked devices controlled by one attacker.'],
  ['Malware', String.raw`\b[Mm]alware\b`, 'Harmful software: viruses, worms, trojans and the like.'],
  ['VX', String.raw`\bVX\b`, 'A very deadly nerve agent.'],
  ['BIS', String.raw`\bBIS\b`, 'Bureau of Indian Standards.'],
  ['MW', String.raw`\bMW\b`, 'Megawatt: a million watts of power.'],
  ['STOVL', String.raw`\bSTOVL\b`, 'Short take-off, vertical landing: jets like the F-35B that land straight down.'],
  ['APC', String.raw`\bAPCs?\b|\b[Aa]rmoured personnel carriers?\b`, 'Armoured personnel carrier: a protected vehicle that carries troops, with only light weapons.'],
  ['EME', String.raw`\bEME\b`, 'Corps of Electronics and Mechanical Engineers: repairs the Army\'s vehicles and equipment.'],
  ['HQ', String.raw`\bHQs?\b`, 'Headquarters.'],
  ['NATO', String.raw`\bNATO\b`, 'North Atlantic Treaty Organization: the US-led military alliance of North America and Europe.'],
  ['RPA', String.raw`\bRPA\b`, 'Remotely piloted aircraft: a drone flown by a pilot on the ground.'],
  ['PIB', String.raw`\bPIB\b`, 'Press Information Bureau: the government\'s official news releases.'],
  ['CIA triad', String.raw`\bCIA triad\b`, 'The three goals of cyber security: keep data secret (confidentiality), correct (integrity) and reachable (availability).'],
  ['Intercept', String.raw`\b[Ii]ntercept(ion|ed|s)?\b`, 'Catching and destroying an incoming missile or aircraft in flight.'],
)

// Finding words: one combined regex finds where a word starts; there every entry is tried and the longest
// match wins, so "Strategic Forces Command" beats "Strategic". Results are cached per text.
const ENTRIES = GLOSSARY.map(([w, src, d]) => ({ w, d, re: new RegExp(src, 'y'), first: starts(src) }))

// The characters a pattern can start with, or null when unsure (then it is always tried). Lets
// findTerms try only the few entries that can begin with the letter in front of it.
function close(src, at) { // index of the ')' matching the '(' at src[at]
  let depth = 0
  for (let k = at; k < src.length; k++) {
    if (src[k] === '\\') { k++; continue }
    if (src[k] === '[') { while (src[k] !== ']') k++; continue }
    if (src[k] === '(') depth++
    else if (src[k] === ')' && --depth === 0) return k
  }
  return -1
}
function starts(src) {
  const out = new Set()
  let depth = 0, from = 0
  const branches = []
  for (let k = 0; k <= src.length; k++) {
    const c = src[k]
    if (c === '\\') { k++; continue }
    if (c === '[') { while (k < src.length && src[k] !== ']') k++; continue }
    if (c === '(') depth++
    else if (c === ')') depth--
    else if ((c === '|' && depth === 0) || k === src.length) { branches.push(src.slice(from, k)); from = k + 1 }
  }
  for (let b of branches) {
    for (;;) {
      if (b.startsWith('\\b')) { b = b.slice(2); continue }
      if (b.startsWith('(?<=') || b.startsWith('(?<!')) { b = b.slice(close(b, 0) + 1); continue }
      break
    }
    if (b[0] === '(') {
      const end = close(b, 0)
      if (end < 0 || '?*'.includes(b[end + 1])) return null
      const inner = starts(b.slice(b.startsWith('(?:') ? 3 : 1, end))
      if (!inner) return null
      inner.forEach((ch) => out.add(ch))
    } else if (b[0] === '[') {
      const cls = b.slice(1, b.indexOf(']'))
      if (cls.includes('-') || cls.startsWith('^')) return null
      for (const ch of cls) out.add(ch)
    } else if (b[0] === '\\') {
      if (/[a-zA-Z]/.test(b[1])) return null
      out.add(b[1])
    } else if (b) out.add(b[0])
    else return null
  }
  return out
}
const ALWAYS = ENTRIES.filter((e) => !e.first)
const BUCKET = new Map()
for (const e of ENTRIES) if (e.first) for (const ch of e.first) { if (!BUCKET.has(ch)) BUCKET.set(ch, []); BUCKET.get(ch).push(e) }
const ANY = new RegExp(GLOSSARY.map(([, src]) => `(?:${src})`).join('|'), 'g')
const BY_NAME = new Map(ENTRIES.map((e) => [e.w, e]))
const CACHE = new Map()

export const lookup = (name) => BY_NAME.get(name) || null

// -> [{ i, len, w }] in order, not overlapping
export function findTerms(text) {
  let hit = CACHE.get(text)
  if (hit) return hit
  hit = []
  ANY.lastIndex = 0
  let m
  while ((m = ANY.exec(text))) {
    const at = m.index
    let best = null
    for (const e of [...(BUCKET.get(text[at]) || []), ...ALWAYS]) {
      e.re.lastIndex = at
      const r = e.re.exec(text)
      if (r && r[0].length && (!best || r[0].length > best.len)) best = { i: at, len: r[0].length, w: e.w }
    }
    if (!best) { ANY.lastIndex = at + 1; continue }
    hit.push(best)
    ANY.lastIndex = at + best.len
  }
  CACHE.set(text, hit)
  return hit
}
