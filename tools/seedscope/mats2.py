# every block in the game -> a picture. Page 1 is the list structs.bin uses, page 2 is only for real worlds
import json,re
from mats import mats,mat_of,WOOD,DYE,LEAF
meta=json.load(open('out/meta.json'));P1=[m for m in meta['mats']];n1={m[0]:i for i,m in enumerate(P1)};assert len(P1)<=255
FULL,ix=mats();full={m[0]:m for m in FULL}
P2=[];n2={}
def add(n,p,a,b):
    if n in n1 or n in n2:return
    n2[n]=len(P2)+256;P2.append([n,p,a,b])
def col(n):
    m=full[n];return m[2],m[3]
for w in WOOD:
    a,b=WOOD[w];add(w+'_stairs','st',a,b);add(w+'_door','door',a,b);add(w+'_planks','p',a,b);add(w+'_fence','post',a,b)
for w in('crimson','warped'):
    a,b=dict(crimson=('6a3249','4f2436'),warped=('2f716d','235754'))[w];add(w+'_planks','p',a,b);add(w+'_stairs','st',a,b);add(w+'_door','door',a,b)
for n in 'stone cobblestone mossy_cobblestone stone_bricks deepslate_bricks deepslate_tiles cobbled_deepslate sandstone smooth_sandstone red_sandstone bricks cut_copper oxidized_cut_copper tuff_bricks polished_tuff polished_blackstone_bricks blackstone nether_bricks red_nether_bricks prismarine_bricks dark_prismarine quartz_block purpur andesite diorite granite mud_bricks'.split():
    a,b=col(n if n in full else n+'_block');add(n+'_stairs','st',a,b)
for m in FULL:
    if re.search('_(wool|bed|glazed|terracotta|log|leaves)$',m[0]):add(*m)
CONC=dict(white='cfd5d6',light_gray='7d7d73',gray='373a3e',black='080a0f',brown='603c20',red='8e2121',orange='e06101',yellow='f1af15',lime='5ea919',green='495b24',cyan='157788',light_blue='2489c7',blue='2d2f8f',purple='64209c',magenta='a9309f',pink='d6658f')
for d in DYE:
    a,b=DYE[d];add(d+'_concrete','flat',CONC[d],CONC[d]);add(d+'_glass','glass',a,'ffffff')
for n,p,a,b in [('redstone_wire','wire','8b8b8b','d8180a'),('repeater','rep','a8a8a8','d8281a'),('comparator','rep','a8a8a8','f0e0c0'),('hopper','hop','4b4b50','26262a'),('piston','pist','ad8f5c','6f6f6f'),('sticky_piston','pist','74b45a','6f6f6f'),('observer','obs','6a6a6a','b01a10'),('dispenser','disp','7d7d7d','202022'),('crafter','disp','85786f','c0a070'),('jukebox','work','6b4530','23160e'),('beacon','lamp','2a4a4c','8ff4ee'),('enchanting_table','work','1c1428','b0202a'),('tnt','tgt','d8442a','efe6dc'),
 ('copper_bulb','lamp','9c5236','ffd08a'),('exposed_copper_bulb','lamp','87694f','f0b878'),('weathered_copper_bulb','lamp','4f7a58','d0c078'),('oxidized_copper_bulb','lamp','3f8068','b8d088'),('cake','cake','f2e9e0','c8302a'),('bee_nest','barrel','d0a040','8a5f1c'),('scaffolding','grate','c9ab5a','6d5a2c'),('respawn_anchor','work','1c0f34','a050f0'),
 ('iron_door','door','d2d2d2','9a9a9a'),('powered_rail','rail','a08a4a','e0b030'),('nether_portal','portal','5a14b8','a45cf5'),('bedrock','c','565656','2c2c2c'),('raw_iron_block','c','a68769','c9a88a'),('raw_copper_block','c','9a6a4f','c0785a'),('raw_gold_block','c','dda82f','f2cf55'),('diamond_block','t','62ede4','3fc9c0'),('emerald_block','t','2ccf5c','1ea046'),('lapis_block','t','1f438c','17336c'),('netherite_block','t','433d40','312c2e'),('amethyst_block','c','8561bf','a678d8'),('budding_amethyst','g2','8561bf','c8a0f0'),('potent_sulfur','g2','d9cf4b','fff27a'),
 ('honey_block','ice','fbb934','ffd46a'),('slime_block','ice','6fc05a','8fe07a'),('sponge','dots','c3c04a','8a8730'),('ancient_debris','o','5f463f','7a5a50'),('nether_quartz_ore','g2','642525','e6d8d0'),('nether_gold_ore','g2','642525','f3cf48'),('chorus','spike','5e395e','8a5f8a'),('dragon_egg','n','0c0a12','1b1426'),('big_dripleaf','lily','5f8f2a','3f6f1a'),('azalea','l','667a2d','505f22'),('flowering_azalea','dots','667a2d','c860c0'),('melon_block','t','6f911f','54741a'),
 ('tube_coral','dots','3157cf','5f82ea'),('brain_coral','dots','cf5b9f','e88ac0'),('bubble_coral','dots','a51aa3','cf50cd'),('fire_coral','dots','a32330','d84a56'),('horn_coral','dots','d8c842','f0e67a'),('chiseled_bookshelf','shelf','b18f57','7d6238'),('shulker_box','chest','956794','6f4a6e'),('cauldron_water','work','4a4a4c','3f76e4'),('soul_campfire','fire','5a4326','4fe0e8'),('conduit','lamp','9a8a70','d8cfa8'),('lodestone','t','939599','6e7074'),('dried_kelp_block','t','343b28','262c1d'),('quartz_bricks','b','ebe6df','cfc9bf'),('smooth_basalt','n','49494f','3d3d43'),('froglight','lamp','f0dcb8','fff6e0')]:add(n,p,a,b)
for o,c in dict(coal='2c2c2c',iron='d8af93',copper='d8784a',gold='f3cf48',redstone='e0200c',lapis='2450c0',diamond='5fe8e0',emerald='2ccf5c').items():add(o+'_ore','g2','7f7f7f',c);add('deepslate_'+o+'_ore','g2','515154',c)
for n,p,a,b in [('polished_blackstone','t','353039','26212b'),('resin_bricks','b','d9641f','a8440e'),('snow_bricks','b','eef5f7','cddbe2'),('packed_ice_bricks','b','8db4fa','6f97e0'),('polished_calcite','t','dfe0dc','c0c1bc'),('polished_sulfur','t','d9cf4b','b3a832'),('polished_cinnabar','t','a1382f','7c241d'),('honeycomb_block','t','e5941d','bd7512'),('command_block','disp','b8846a','e0c0a0'),('jack_o_lantern','lamp','c6751a','ffd25a'),('smooth_red_sandstone','n','b9611d','ab5619'),('exposed_copper','b','a17d67','85634f'),('weathered_copper','b','6c9a6e','567d5a'),('lime_terracotta','n','677535','586429'),('green_terracotta','n','4c532a','404622'),('magenta_terracotta','n','95586c','82495c'),('pink_terracotta','n','a14e4e','8a4040'),('purple_terracotta','n','764656','653a49'),('daylight_detector','work','8a7455','d8cdb8'),('tinted_glass','glass','2c262e','54485a'),('sunflower','flower','7fb238','f5c83d')]:add(n,p,a,b)
for m in FULL:add(*m)
assert len(P2)<=255,len(P2)
FB=dict(attached_melon_stem='carrots',attached_pumpkin_stem='carrots',calcite_pillar='polished_calcite',chain_command_block='command_block',repeating_command_block='command_block',test_block='command_block',test_instance_block='command_block',chipped_anvil='anvil',golden_dandelion='fl_yellow',open_eyeblossom='fl_yellow',pitcher_plant='fl_blue',red_shrub='tall_grass',wither_rose='fl_red',shelf_mushroom='mushroom',powder_snow_cauldron='cauldron_water',quartz_pillar='quartz_block',quartz_slab='quartz_block',wet_sponge='sponge',ice_crystal='ice',nether_brick_fence='nether_bricks',dried_ghast='polished_calcite',chiseled_soulshale='soul_soil')
SK='air cave_air void_air structure_void light barrier'.split()
HIDE=re.compile(r'(torch|_button|_pressure_plate|sign|banner|^lever|^ladder|^vine|glow_lichen|sculk_vein|tripwire|^string|cave_vines|weeping_vines|twisting_vines|hanging_moss|^cocoa|sea_pickle|coral_(wall_)?fan|_sensor$|amethyst_(bud|cluster)|pointed_dripstone|sulfur_spike|spore_blossom|hanging_roots|_chain$|end_rod|dripleaf_stem|item_frame|resin_clump|(skeleton|player|zombie|creeper|dragon|piglin)_(wall_)?(head|skull)$|^frogspawn|^turtle_egg|sniffer_egg|^heavy_core|lightning_rod|_shelf$)')
SPEC=dict(bubble_column='water',kelp_plant='kelp',tall_seagrass='seagrass',sculk_shrieker='sculk',sculk_catalyst='sculk',dropper='dispenser',piston_head='oak_planks',moving_piston='oak_planks',iron_trapdoor='iron_door',water_cauldron='cauldron_water',lava_cauldron='lava',end_portal='endportal',end_portal_frame='eyeframe',end_gateway='endportal',snow='snow_block',chorus_plant='chorus',chorus_flower='chorus',nether_wart='nether_wart',carrots='carrots',beetroots='carrots',torchflower_crop='carrots',pitcher_crop='carrots',melon='melon_block',amethyst_block='amethyst_block',azalea_leaves='azalea',flowering_azalea_leaves='flowering_azalea',azalea='azalea',small_dripleaf='tall_grass',warped_roots='tuftless',activator_rail='powered_rail',detector_rail='rail',copper_grate='copper_grate',straw_bed='hay_block',brittle_ice='ice',frosted_ice='ice',bamboo_sapling='tall_grass',ochre_froglight='froglight',verdant_froglight='froglight',pearlescent_froglight='froglight',fire='fire',beehive='bee_nest',bamboo_block='bamboo_planks',stripped_bamboo_block='bamboo_planks',bamboo_mosaic='bamboo_planks',sculk='sculk',trapped_chest='chest',copper_chest='chest',light_weighted='stone',suspicious_gravel='gravel',rooted_dirt='dirt',mangrove_propagule='tall_grass',crying_obsidian='crying_obsidian',iron_bars='iron_bars',magma_block='magma_block',sulfur='sulfur')
def res(n):
    if n in SK:return 0
    if HIDE.search(n):return -1
    f=lambda x:n1.get(x,n2.get(x))
    n0=n.replace('infested_','')
    n=re.sub('^(waxed_)','',n0)
    if n in('warped_roots','nether_sprouts','crimson_roots','crimson_fungus','warped_fungus','moss_carpet','pale_moss_carpet','leaf_litter','wildflowers','pink_petals') and n not in('leaf_litter','wildflowers','pink_petals'):return -1
    if n in SPEC and f(SPEC[n]) is not None:return f(SPEC[n])
    if f(n) is not None:return f(n)
    if n.endswith('shulker_box'):return f('shulker_box')
    if n.endswith('candle_cake'):return f('cake')
    if n.endswith('candle'):return f('candle') or f('lantern')
    if 'copper' in n:
        m=re.sub('^(exposed|weathered)_','oxidized_' if n.startswith('weathered') else '',n)
        if m.endswith('bulb'):return f(n) or f(m)
        if re.search('door$',m):m=m.replace('_trapdoor','_grate').replace('_door','_grate')
        if m.endswith('_bars'):return f('iron_bars')
        if m.endswith('_stairs') or m.endswith('_slab'):return f(re.sub('_(stairs|slab)$','_stairs' if m.endswith('stairs') else '',m))
        if f(m) is not None:return f(m)
        if m=='oxidized_copper' or m=='oxidized_copper_block':return f('oxidized_copper') or f('oxidized_cut_copper')
    m=re.match('(tube|brain|bubble|fire|horn)_coral',n)
    if m:return f(m[0])
    if n.startswith('dead_') and 'coral' in n:return f('gravel')
    m=re.match('(%s)_(.*)'%'|'.join(sorted(DYE,key=len,reverse=True)),n)
    if m:
        d,r=m.groups()
        if 'glass' in r:return f(d+'_glass')
        if r.startswith('concrete'):return f(d+'_concrete')
        if r.startswith('carpet') or r.startswith('wool'):return f(d+'_wool')
        if r.startswith('glazed'):return f(d+'_glazed') or f(d+'_wool')
        if r=='terracotta':return f(d+'_terracotta')
        if r=='bed':return f(d+'_bed')
    m=re.match('(%s)_(.*)'%'|'.join(sorted(list(WOOD)+['crimson','warped'],key=len,reverse=True)),n)
    if m:
        w,r=m.groups()
        if r=='stairs':return f(w+'_stairs')
        if 'door' in r:return f(w+'_door')
        if 'fence' in r:return f(w+'_fence') or f(w+'_planks')
        if 'sapling' in r:return f('tall_grass')
        if r in('hyphae','stem'):return f(w+'_stem')
        if r=='wood':return f(w+'_log')
        if r in('slab','planks','mosaic','mosaic_slab'):return f(w+'_planks')
        if r=='mosaic_stairs':return f(w+'_stairs')
    m=re.match('stripped_(crimson|warped)',n)
    if m:return f(m[1]+'_planks')
    m=re.match('(.*)_(stairs|slab|wall)$',n)
    if m:
        for c in(m[1],m[1]+'s',m[1]+'_block'):
            if m[2]=='stairs' and f(c+'_stairs') is not None:return f(c+'_stairs')
            if f(c) is not None:return f(c)
    q=mat_of(n,ix)
    if q is None:return -1
    if q[0]!='?':
        if f(q) is not None:return f(q)
        if q not in full:return None
        a,b=col(q);h=lambda c:[int(c[i:i+2],16) for i in(0,2,4)]
        return min(range(1,len(P1)),key=lambda i:sum((x-y)**2 for x,y in zip(h(a),h(P1[i][2]))))
    return None
import os
B=sorted(k.replace('minecraft:','') for k in json.load(open('/home/claude/w/mcsum/registries/data.json'))['block'])
mp={};un=[]
for n in B:
    r=res(n)
    if r is None:
        f=lambda x:n1.get(x,n2.get(x));w=re.sub('^waxed_','',n);r=f(FB.get(w,''))
        if r is None and w=='icicle':r=-1
        if r is None and 'copper' in w:r=f('copper_golem') if 'golem' in w else f('lantern') if 'lantern' in w else f('chest') if 'chest' in w else f(w)
        if r is None:
            m=re.sub('^(chiseled|cracked|cut|smooth)_','',re.sub('_(slab|stairs|wall)$','',w))
            for c in(m,m+'s',m.replace('_brick',''),m.replace('_bricks',''),'polished_'+m,'polished_'+re.sub('_bricks?$','',m),m+'_block'):
                if f(c) is not None:r=f(c);break
    if r is None:un.append(n);r=n1['stone']
    mp[n]=r
print(len(P1),len(P2),len(B),'unmapped',un)
json.dump(dict(p2=P2,map=mp),open('out/blocks.json','w'),separators=(',',':'))
