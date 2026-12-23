import re
# family colours: own picks
WOOD=dict(oak=('b18f57','8e6f3f'),spruce=('7a5731','5d4123'),birch=('cdbb80','ac9a63'),jungle=('ad7a56','8a5c3f'),acacia=('b0603a','8a4727'),dark_oak=('4c3219','372310'),mangrove=('7c3632','5b2624'),cherry=('e4b5ac','c78e88'),bamboo=('c9b153','a48e3b'),pale_oak=('e3dad6','bdb2ae'),poplar=('d9a75f','b4843f'))
BARK=dict(oak=('6d5534','a98a55'),spruce=('3d2817','7a5731'),birch=('dcdad2','c3b27c'),jungle=('594519','a8764f'),acacia=('6a6259','ac5f38'),dark_oak=('3b2a16','4c3219'),mangrove=('56432b','7c3632'),cherry=('37202b','dba39c'),pale_oak=('595049','e3dad6'),poplar=('b7ab97','d9a75f'))
LEAF=dict(oak=('4a7a2c','3a6321'),spruce=('3e6144','2f4c35'),birch=('6b8f46','557438'),jungle=('3a8a1f','2d6e17'),acacia=('6f8b34','596f29'),dark_oak=('3d6a22','2f5419'),mangrove=('568a2c','447021'),cherry=('ecb3cf','d98fb4'),pale_oak=('7c8378','656c62'),orange_poplar=('d8792c','b85f1d'),red_poplar=('b8402c','96301f'),yellow_poplar=('dcb13a','bd9327'))
DYE=dict(white=('e6e9e9','cfd3d4'),light_gray=('9a9a92','83837c'),gray=('474f52','3a4144'),black=('1c1d22','121216'),brown=('7a4d2c','633d22'),red=('a52a24','87201b'),orange=('ec7a1c','cc6511'),yellow=('f3c22d','d5a61c'),lime=('74b81d','5f9a15'),green=('597123','475b1b'),cyan=('178a90','117076'),light_blue=('3fb0d9','2f95bb'),blue=('383c9d','2d3083'),purple=('7b2cab','65228f'),magenta=('bd47b2','9f3895'),pink=('ed8fae','d97596'))
def h(c):return tuple(int(c[i:i+2],16) for i in (0,2,4))
STONE=dict(
 stone=('n','7f7f7f','727272'),smooth_stone=('t','9e9e9e','8a8a8a'),cobblestone=('c','838383','616161'),mossy_cobblestone=('c','6f7f5c','566447'),stone_brick=('b','7c7b7c','626162'),stone_bricks=('b','7c7b7c','626162'),mossy_stone_bricks=('b','74795f','5a6048'),cracked_stone_bricks=('b','777677','585758'),chiseled_stone_bricks=('t','7a797a','5c5b5c'),
 andesite=('n','888989','777878'),polished_andesite=('t','858988','707473'),diorite=('n','c0c0c1','a9a9aa'),polished_diorite=('t','c5c5c6','aaaaab'),granite=('n','966b59','805a4b'),polished_granite=('t','9c6e5c','84594a'),
 deepslate=('n','515154','444447'),cobbled_deepslate=('c','4f4f52','3a3a3d'),polished_deepslate=('t','494a4a','393a3a'),deepslate_brick=('b','474748','343435'),deepslate_bricks=('b','474748','343435'),deepslate_tile=('b','373738','28282a'),deepslate_tiles=('b','373738','28282a'),chiseled_deepslate=('t','3a3a3b','29292b'),reinforced_deepslate=('t','59605a','8fa39a'),
 tuff=('n','6d6e67','5e5f59'),polished_tuff=('t','646963','525750'),tuff_bricks=('b','62675f','4c514a'),chiseled_tuff=('t','5b6159','464b44'),chiseled_tuff_bricks=('t','656a62','4f544c'),
 blackstone=('c','2c262f','211b24'),polished_blackstone_bricks=('b','332d37','231e26'),polished_blackstone_brick=('b','332d37','231e26'),gilded_blackstone=('g2','2c262f','c9922a'),chiseled_polished_blackstone=('t','37313b','25202a'),basalt=('o','4d4e53','6c6d73'),polished_basalt=('o','5a5b60','77787e'),smooth_basalt=('n','49494f','3d3d43'),
 sandstone=('t','dbcf9f','c6b986'),smooth_sandstone=('n','dfd3a3','d3c694'),cut_sandstone=('t','d9cc9b','c2b482'),chiseled_sandstone=('t','d8cb99','bfb07d'),red_sandstone=('t','b9611d','a05118'),
 bricks=('b','98614f','a99689'),brick=('b','98614f','a99689'),mud_bricks=('b','8a694f','71543f'),mud_brick=('b','8a694f','71543f'),packed_mud=('n','8f6c51','7e5e46'),
 prismarine=('c','64a096','4a8278'),dark_prismarine=('t','345c4d','284a3d'),prismarine_bricks=('b','64a895','4c8b7a'),sea_lantern=('lamp','b9d6cd','f0fbf4'),
 purpur_block=('t','a97ca9','8e628e'),purpur=('t','a97ca9','8e628e'),purpur_pillar=('o','ab80aa','8e628e'),end_stone_bricks=('b','dce2a5','bcc184'),end_stone=('n','dde0a4','cdd08f'),
 netherrack=('n','642525','521c1c'),nether_bricks=('b','2f171b','1f0e11'),red_nether_bricks=('b','470709','2f0405'),magma_block=('g2','55260f','e07a20'),soul_sand=('n','52402f','443427'),soul_soil=('n','4c3a2d','403025'),glowstone=('lamp','b08848','ffd98a'),obsidian=('n','130c1d','221736'),crying_obsidian=('g2','1b0f2c','8a2be2'),quartz_block=('t','ebe6df','d5cfc6'),smooth_quartz=('n','ece7e0','dfd9d1'),
 cut_copper=('b','be6a4c','9d5239'),copper_block=('t','c06c50','a4573d'),chiseled_copper=('t','b9654a','95482f'),copper_grate=('grate','b9654a','5c3324'),copper_bulb=('lamp','9c5236','ffd08a'),oxidized_cut_copper=('b','4f9b7f','3b7c65'),oxidized_copper=('t','52a183','418a6f'),oxidized_chiseled_copper=('t','4d9a7d','3a7a62'),oxidized_copper_grate=('grate','4f9b7f','25463a'),
 gold_block=('t','f6cf3d','dba920'),gold_ore=('g2','7f7f7f','f3cf48'),iron_ore=('g2','7f7f7f','d8af93'),coal_ore=('g2','7f7f7f','2c2c2c'),coal_block=('n','161616','0c0c0c'),redstone_block=('t','ab1b09','861003'),iron_block=('t','dcdcdc','bdbdbd'),raw_iron=('g2','a68769','d9b99b'),
 dirt=('n','866043','714f36'),coarse_dirt=('n','77553b','5e4330'),podzol=('n','5c3f18','7c5325'),mud=('n','3c393d','302e32'),clay=('n','a0a6b3','9299a7'),gravel=('c','837f7e','6b6766'),sand=('n','dbcfa3','d0c393'),red_sand=('n','be6621','ad5a1a'),snow_block=('snow','f4fbfb','e2edf2'),powder_snow=('snow','f8fdfd','e8f2f4'),ice=('ice','8fb3f5','b8d0fb'),packed_ice=('ice','8db4fa','a9c8fc'),blue_ice=('ice','74a8fd','92bdfe'),moss_block=('n','596e2d','4a5d24'),pale_moss_block=('n','6b7069','5a5f58'),mycelium=('n','6f6366','8a7b80'),calcite=('n','dfe0dc','cfd0cb'),dripstone_block=('n','866c5d','735b4e'),pointed_dripstone=('spike','866c5d','a68b7a'),
 hay_block=('hay','a68b0c','c8ab2b'),bone_block=('o','d1ceb2','e9e6cf'),melon=('t','6f911f','54741a'),pumpkin=('t','c6751a','a65c10'),carved_pumpkin=('t','c6751a','7a3f0a'),target=('tgt','e5b0a6','c0392b'),note_block=('p','5a3a29','432a1d'),redstone_lamp=('lamp','6d3b20','c88a56'),resin_block=('t','d9641f','b84c12'),
 brown_mushroom_block=('n','957051','846246'),red_mushroom_block=('dots','c82e2d','ead9d2'),mushroom_stem=('n','cbc4b9','b9b1a5'),sculk=('g2','0c1e25','1ba4a5'),creaking_heart=('g2','595049','e0761f'),shroomlight=('lamp','c4592f','ffb067'),nether_wart_block=('n','730201','5d0101'),warped_wart_block=('n','167779','115d5f'),crimson_nylium=('n','831f1f','6a1616'),warped_nylium=('n','2b7265','1f5a4f'),crimson_stem=('o','5c1a20','7e3a56'),warped_stem=('o','3b5b56','3a8e8c'),sulfur=('n','d9cf4b','c1b637'),cinnabar=('n','a1382f','872a23'),
)
SPECIAL=dict(
 dirt_path=('path','94794b','7d643b'),grass_block=('grass','7fb238','6fa02e'),farmland=('farm','6e4a2c','4f331d'),water=('water','3f76e4','2f62cc'),lava=('lava','d8591c','ffb33a'),
 glass=('glass','c8e4ea','ffffff'),spawner=('spawn','1f3347','4a7396'),trial_spawner=('spawn','3a5a6b','f08a3c'),vault=('chest','3c4e57','f0a03c'),
 chest=('chest','a3712b','5a3b12'),ender_chest=('chest','2a3b3d','58c0a0'),barrel=('barrel','7a5731','4d351d'),bookshelf=('shelf','8a6a3c','a03a2a'),lectern=('work','a98348','6b4b25'),crafting_table=('work','8f5b30','c89b62'),cartography_table=('work','6a5a48','d8caa0'),fletching_table=('work','c5b47e','8b6b4a'),smithing_table=('work','3a3c4a','2a2b33'),stonecutter=('work','8b8580','cfcfcf'),loom=('work','b7a27c','8e7753'),composter=('work','6d4524','4a2d14'),cauldron=('work','4a4a4c','3f76e4'),blast_furnace=('work','55545a','8f8e94'),smoker=('work','584836','8a8072'),furnace=('work','6e6e6e','4c4c4c'),grindstone=('work','8e8e8e','5b4632'),brewing_stand=('work','7f7f7f','d9b13b'),bell=('lamp','c9a227','ffe27a'),anvil=('work','444447','6a6a6e'),jigsaw=('n','7f7f7f','727272'),
 campfire=('fire','5a4326','ff9a2e'),fire=('fire','7a2a10','ffb02e'),soul_fire=('fire','16424a','4fe0e8'),cobweb=('web','dfe3e6','9a9fa3'),iron_bars=('grate','8b8c89','2b2c2b'),cactus=('spike','5a8a2c','3d6420'),bamboo=('spike','6d9a2a','4f7a1c'),sugar_cane=('spike','93bf62','6f9a45'),lily_pad=('lily','2f8a35','3f76e4'),
 lantern=('lamp','4a4d5a','ffd37a'),candle=('lamp','d8c9a0','ffe9a8'),end_rod=('lamp','e8e0d6','ffffff'),decorated_pot=('t','8c4f38','6b3a28'),flower_pot=('flower','7c4a35','d8453a'),rail=('rail','8a7a5a','a9a9a9'),
 wheat=('crop','b7a43a','6e4a2c'),carrots=('crop','4f9a2a','6e4a2c'),potatoes=('crop','5aa33a','6e4a2c'),nether_wart=('crop','8e1f24','52402f'),berry=('crop','3f6a3a','b8302a'),
 fl_red=('flower','7fb238','d8302a'),fl_yellow=('flower','7fb238','f5d63d'),fl_blue=('flower','7fb238','5a7df0'),fl_white=('flower','7fb238','f2f2ee'),fl_pink=('flower','7fb238','f0a0d0'),tall_grass=('tuft','7fb238','5b8a26'),dead_bush=('tuft','dbcfa3','8a6433'),leaf_litter=('tuft','7fb238','a86a32'),
 mushroom=('flower','7fb238','a07a5a'),skull=('t','c9c9b8','a0a08e'),wall_dark=('n','161a1f','20262d'),void=('void','05060a','05060a'),portal=('portal','5a14b8','a45cf5'),endportal=('portal','04130f','2fae93'),eyeframe=('work','dde0a4','2b6b52'),eyefilled=('work','2f9a72','c9f7d0'),copper_golem=('work','c06c50','ffd08a'),
 kelp=('tuft','3f76e4','3d7a35'),seagrass=('tuft','3f76e4','3f9a4a'),coral=('dots','c93f6d','f1b63c'))
def mats():
    M=[('air','void','000000','000000')]; ix={'air':0}
    def add(n,p,a,b):
        if n not in ix: ix[n]=len(M);M.append((n,p,a,b))
    for n,(p,a,b) in list(SPECIAL.items())+list(STONE.items()): add(n,p,a,b)
    for w,(a,b) in WOOD.items(): add(w+'_planks','p',a,b); add(w+'_fence','post',a,b)
    for w,(a,b) in BARK.items(): add(w+'_log','o',a,b)
    for w,(a,b) in LEAF.items(): add(w+'_leaves','l',a,b)
    for d,(a,b) in DYE.items():
        add(d+'_wool','w',a,b); add(d+'_bed','bed',a,'f0f0ec')
    TC=dict(white=('d1b1a1','c0a091'),light_gray=('876a61','775c54'),gray=('392a23','2f221c'),brown=('4d3323','40291c'),red=('8e3c2e','7c3226'),orange=('a15325','8e471e'),yellow=('ba8523','a5751c'),cyan=('565b5b','4a4f4f'),light_blue=('716c89','625e78'),blue=('4a3b5b','3e314d'),black=('251610','1c100b'))
    add('terracotta','n','985e43','864f38')
    for d,(a,b) in TC.items(): add(d+'_terracotta','n',a,b)
    for d in DYE: add(d+'_glazed','tgt',DYE[d][0],DYE[d][1])
    return M,ix
SKIP=set('air cave_air structure_void void_air structure_block jigsaw torch wall_torch redstone_torch redstone_wall_torch lever ladder vine tripwire tripwire_hook redstone_wire repeater comparator string barrier light iron_chain pale_hanging_moss dragon_wall_head sculk_sensor sea_pickle cocoa'.split())
def mat_of(name,ix):
    n=name.replace('minecraft:','')
    if n in SKIP or n.endswith('_button') or n.endswith('_pressure_plate') or 'wall_sign' in n or 'wall_banner' in n: return None
    n=n.replace('waxed_','').replace('infested_','')
    n={'cracked_polished_blackstone_bricks':'polished_blackstone_bricks','cracked_deepslate_bricks':'deepslate_bricks','cracked_deepslate_tiles':'deepslate_tiles'}.get(n,n)
    if n in ix: return n
    m=re.sub('_(slab|stairs|wall)$','',n)
    if m in ix: return m
    if m+'s' in ix: return m+'s'
    if m in WOOD: return m+'_planks'
    m2=re.match('(%s)_(.*)'%'|'.join(sorted(WOOD,key=len,reverse=True)),n)
    if m2:
        w,r=m2.groups()
        if 'fence' in r: return w+'_fence'
        if 'sapling' in r: return 'tall_grass'
        return w+'_planks'
    if n.startswith('stripped_'):
        w=re.sub('_(log|wood)$','',n[9:]);return w+'_planks'
    if n.endswith('_wood'): return n[:-5]+'_log'
    for d in sorted(DYE,key=len,reverse=True):
        if n.startswith(d+'_'):
            r=n[len(d)+1:]
            if r in('wool','carpet','concrete','concrete_powder','wool_stairs'):return d+'_wool'
            if r=='bed':return d+'_bed'
            if 'glass' in r:return 'glass'
            if r=='glazed_terracotta':return d+'_glazed'
            if r=='tulip':return {'red':'fl_red','orange':'fl_yellow','white':'fl_white','pink':'fl_pink'}[d]
            if r=='candle':return 'candle'
            if r=='mushroom':return 'mushroom'
            if r=='terracotta':return d+'_wool'
    T={'glass_pane':'glass','snow':'snow_block','suspicious_sand':'sand','damaged_anvil':'anvil','water_cauldron':'cauldron','soul_lantern':'lantern','moss_carpet':'moss_block','pale_moss_carpet':'pale_moss_block','mangrove_roots':'mangrove_log','muddy_mangrove_roots':'mud','short_grass':'tall_grass','large_fern':'tall_grass','fern':'tall_grass','bush':'tall_grass','firefly_bush':'tall_grass','short_dry_grass':'dead_bush','tall_dry_grass':'dead_bush','poppy':'fl_red','rose_bush':'fl_red','dandelion':'fl_yellow','cactus_flower':'fl_pink','wildflowers':'fl_yellow','pink_petals':'fl_pink','peony':'fl_pink','lilac':'fl_pink','allium':'fl_pink','azure_bluet':'fl_white','oxeye_daisy':'fl_white','lily_of_the_valley':'fl_white','blue_orchid':'fl_blue','cornflower':'fl_blue','closed_eyeblossom':'fl_white','sweet_berry_bush':'berry','melon_stem':'crop' and 'carrots','pumpkin_stem':'carrots','skeleton_skull':'skull','iron_trapdoor':'iron_block','dispenser':'furnace','hopper':'cauldron','piston_head':'oak_planks','sticky_piston':'smooth_stone','bamboo_fence':'bamboo_fence','straw_bed':'hay_block','oxidized_copper_chest':'chest','oxidized_copper_golem_statue':'copper_golem','oxidized_copper_lantern':'lantern','oxidized_copper_trapdoor':'oxidized_copper_grate','oxidized_copper_door':'oxidized_copper','copper_door':'copper_block','copper_trapdoor':'copper_grate','mud_brick':'mud_bricks','petrified_oak_slab':'oak_planks'}
    if n in T:return T[n]
    if n.startswith('potted_'):return 'flower_pot'
    return '?'+n
