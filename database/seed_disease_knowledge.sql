-- AgriMitra AI: starter content for disease_knowledge.
-- IMPORTANT: this is general background only. It has NOT been verified by an agricultural expert.
--  * verified_recommendations is intentionally NULL (no chemical names or doses).
--  * last_verified_at is NULL, so the app shows an "awaiting expert verification" notice.
-- Review each row against a cited source (e.g. ICAR, IRRI Rice Knowledge Bank, your state agricultural
-- university), then fill in verified_recommendations, source_name, source_url and last_verified_at.
-- Run after schema.sql and policies.sql, with the service role (SQL editor).

insert into public.disease_knowledge
  (disease_name, description, symptoms, causes, prevention, verified_recommendations, source_name, source_url, last_verified_at)
values
('blast',
 $$A fungal disease of rice that can affect leaves, stem nodes and the neck of the panicle.$$,
 $$Spindle or diamond-shaped spots on leaves with grey or whitish centres and brown margins.
Dark lesions at stem nodes or at the panicle neck, which can make the stem or panicle break.$$,
 $$Caused by a fungus whose spores travel in the air.
More likely with high humidity, long periods of leaf wetness, cool nights and heavy nitrogen use.$$,
 $$Use certified seed and varieties recommended locally.
Avoid applying too much nitrogen.
Manage water and avoid very dense planting.
Remove infected stubble and weeds after harvest.$$,
 null, 'Pending expert verification (general background)', null, null),

('brown_spot',
 $$A fungal leaf and grain disease of rice, often linked to weak or stressed plants.$$,
 $$Oval brown spots on leaves, often with a grey or tan centre.
Spots can also appear on grains.$$,
 $$Caused by a fungus that can travel on seed.
More likely in nutrient-poor soils and when plants face water stress.$$,
 $$Use healthy, clean seed.
Keep plant nutrition balanced.
Avoid water stress.
Remove crop residues and weeds from the field.$$,
 null, 'Pending expert verification (general background)', null, null),

('bacterial_leaf_blight',
 $$A bacterial disease of rice that dries out leaves and can wilt young plants.$$,
 $$Water-soaked or yellow stripes starting at leaf tips or edges, turning straw-coloured with wavy margins.
Young seedlings may wilt and die.$$,
 $$Caused by bacteria that spread through irrigation and rain water, wind-driven rain, infected seed and stubble.
More likely after wounding of leaves, flooding and heavy nitrogen use.$$,
 $$Use clean seed and locally recommended resistant varieties.
Keep nitrogen balanced.
Avoid letting water flow from infected fields into healthy ones.
Remove infected stubble and weeds.$$,
 null, 'Pending expert verification (general background)', null, null),

('bacterial_leaf_streak',
 $$A bacterial disease of rice that causes narrow streaks on leaves.$$,
 $$Narrow, dark-green to yellow-brown water-soaked streaks running between the leaf veins.
Small beads of bacterial ooze may appear on the streaks.$$,
 $$Caused by bacteria spread by rain, wind and contaminated water.
More likely in warm, humid weather.$$,
 $$Use clean seed and resistant varieties where available.
Avoid excess nitrogen.
Remove infected stubble and weeds.$$,
 null, 'Pending expert verification (general background)', null, null),

('bacterial_panicle_blight',
 $$A bacterial disease that affects rice panicles and grain filling.$$,
 $$Grains turn pale or discoloured and fill poorly, leaving panicles that stand upright with empty grains.
Seedlings can also rot.$$,
 $$Caused by bacteria that can travel on seed.
More likely with hot nights and high humidity around flowering.$$,
 $$Use clean seed.
Avoid late or heavy nitrogen and very dense sowing.
Rotate crops where possible.$$,
 null, 'Pending expert verification (general background)', null, null),

('dead_heart',
 $$A symptom caused by stem borer larvae feeding inside rice stems during the vegetative stage, not a disease caused by a germ.$$,
 $$The central shoot turns brown and dries, and it pulls out easily from the plant.$$,
 $$Caused by stem borer caterpillars feeding inside the stem.$$,
 $$Scout fields regularly and remove affected tillers early.
Destroy stubble after harvest.
Avoid staggered planting in the same area.$$,
 null, 'Pending expert verification (general background)', null, null),

('downy_mildew',
 $$A disease of rice caused by a water mould, mostly seen in waterlogged young crops.$$,
 $$Pale or yellow spots on leaves, stunted plants, and twisted or distorted growth at the top of the plant.$$,
 $$Caused by an organism that favours flooded or waterlogged fields early in the crop.$$,
 $$Avoid waterlogging, especially in seedlings, and keep drainage good.
Use clean seed.
Remove infected plants and weeds.$$,
 null, 'Pending expert verification (general background)', null, null),

('hispa',
 $$Damage to rice leaves caused by the rice hispa beetle and its grubs.$$,
 $$White parallel streaks where the leaf surface has been scraped away.
Leaf tips may dry out, and grubs can tunnel inside leaves.$$,
 $$Caused by the beetle feeding on leaves; grubs mine within leaves.
More likely in dense, heavily fertilised crops and near weedy grasses.$$,
 $$Avoid too much nitrogen.
Keep fields and bunds free of weeds.
Scout regularly and ask an advisor about local action thresholds.$$,
 null, 'Pending expert verification (general background)', null, null),

('tungro',
 $$A viral disease of rice spread by green leafhoppers.$$,
 $$Yellow to orange colour on leaves, starting from the tips.
Stunted plants with fewer tillers.$$,
 $$Caused by viruses carried from plant to plant by green leafhoppers feeding on rice.$$,
 $$Use resistant varieties recommended locally.
Plant at the same time as neighbouring fields.
Remove infected plants, stubble and weed hosts.
Ask your agricultural officer how to manage leafhoppers in your area.$$,
 null, 'Pending expert verification (general background)', null, null),

('normal',
 $$No disease was detected on this leaf by the model.$$,
 null, null,
 $$Keep scouting your field regularly, especially after rain or humid weather.
Keep nutrition and water management balanced.$$,
 null, 'Pending expert verification (general background)', null, null)
on conflict (disease_name) do nothing;
