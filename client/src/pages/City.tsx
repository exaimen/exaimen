import React, { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ArrowLeft, Flame, Mountain, Pickaxe, Bone, TreePine, Footprints, Crown, Coins, Lock, Star, Apple, Palette, Users, Target, Home, Music, Shirt, MessageCircle, Sparkles, Dog, Zap, Shield, RefreshCw, Hammer, BookOpen, Sword, Heart, Wrench, Crosshair, ChevronLeft, ChevronRight, Wheat, Droplets, ScrollText, Triangle, Skull, Theater, User, Gem, Award, Eye, Sun, Building2, Scale, Brush, Ship, Layers, Leaf, Car, Handshake, Pyramid, TrendingDown, Axe, TrendingUp, CircleDollarSign, Spade, Truck, ChefHat, Beef, Swords, Sunrise, Flag, Circle, Check, Bird, Cross, Sparkle, PenTool, Book, Merge, FileText, DollarSign, Scroll, Coffee, Package, Split, CreditCard, Hash, Calculator, School, Building, RotateCcw, Cog, Train, Settings, Radio, Camera, Globe, Rocket, Factory, Navigation, Lightbulb, Microchip, Wifi, Phone, Brain, Laptop, Battery, Monitor, Network, Plug, Briefcase, Clipboard, Microscope, Plane, Atom, Tv, GraduationCap, Link, Church, Compass, BookOpenCheck, Telescope, Snowflake, Signal } from 'lucide-react';
import islamicArmyBackground from '@assets/7d8e8d54-6e6c-48a0-a344-cd566f89e363_1753508973745.jpg';
import islamicCityBackground from '@assets/9dd9647c-f45a-4465-9d5b-3dc90dfa10b7_1753510111609.jpg';

// Hilal (Crescent) SVG Icon Component - Türkiyə və Azərbaycan bayrağı kimi
const CrescentIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c1.8 0 3.5-0.5 5-1.3C14.2 19.5 12 16.1 12 12c0-4.1 2.2-7.5 5-8.7C15.5 2.5 13.8 2 12 2z"/>
  </svg>
);
import { useLocation } from 'wouter';
import { useAppContext } from '@/context/AppContext';
import { useWebSocket } from '@/context/WebSocketContext';
import { useToast } from '@/hooks/use-toast';
import primitiveBackground from '@assets/50ddf1bb-9306-4977-8e77-af6d0544ab39_1752329450811.jpg';
import primitive2Background from '@assets/ab2f37ca-7b31-4fe6-b340-c9df9c54e992_1752518229611.jpg';
import primitive3Background from '@assets/9062a2b5-5fff-4f8c-9e9e-b85d4c3cd172_1752597184954.jpg';
import primitive4Background from '@assets/770a183e-68b2-481a-a685-db89a1d1f0a6_1752605393215.jpg';
import primitive5Background from '@assets/c4fb4c00-e805-4ab3-87bd-09b98212ac32_1752606889003.jpg';
import egyptBackground from '@assets/30fe5696-ce6a-4782-bb24-5cbb386217ee_1753023946764.jpg';
import chinaBackground from '@assets/f5749861-ddb4-4b78-bff0-405a1871d11f_1753358246923.jpg';
import egypt2Background from '@assets/a9a0f4f9-e345-4eb4-9b7e-9bf808a215c6_1753024517285.jpg';
import egypt3Background from '@assets/0ad2d0c5-54cd-4c81-b5ac-9fdc24eb8e35_1753039396762.jpg';
import egypt4Background from '@assets/92ac63e0-dad0-418b-8bcc-799325da16ce_1753039865234.jpg';
import egypt5Background from '@assets/background-the-nile-river-flows-from-the-bottom-of-th_1753188316771.jpg';
import romeBackground from '@assets/cbb8ad17-8f2a-4112-bfef-2973333b22d2_1753197211702.jpg';
import rome2Background from '@assets/e6755da3-ba3b-4edd-bbe5-1d49dd578693_1753202876067.jpg';
import rome3Background from '@assets/adbc75bc-7336-4752-b1f8-775c8b64b02e_1753286339071.jpg';
import rome4Background from '@assets/2ce7261e-3c19-4992-8c09-6a9a8ca6d1bb_1753286804208.jpg';
import rome5Background from '@assets/eba561f1-3ff3-4f96-801f-2436a5c20fbd_1753288317337.jpg';
import china2Background from '@assets/424e061b-63a1-46d9-93bf-b0495710b625_1753361749009.jpg';
import china3Background from '@assets/a7a65197-d42e-4eef-935a-661bd025e8ce_1753367870727.jpg';
import china4Background from '@assets/output_1753368922375.jpg';
import china5Background from '@assets/6f0fddfb-3ada-43ab-8917-68843d65cf8e_1753380248970.jpg';
import middleEast1Background from '@assets/7d8e8d54-6e6c-48a0-a344-cd566f89e363_1753508973745.jpg';
import middleEast3Background from '@assets/85204040-52b7-45bf-ab89-52e759be366a_1753511293319.jpg';
import middleEast4Background from '@assets/8cfc10a0-86bf-4869-8cde-3d518251d6c2_1753512107009.jpg';
import middleEast5Background from '@assets/48154bfc-ff8c-42bc-8fb2-160ae1c89df9_1753515679960.jpg';
import middleWest1Background from '@assets/1_1753796724751.jpg';
import middleWest2Background from '@assets/2_1753797106540.jpg';
import middleWest3Background from '@assets/3_1753797673111.jpg';
import middleWest4Background from '@assets/4_1753801765341.jpg';
import middleWest5Background from '@assets/5_1753802497424.jpg';
import renaissance1Background from '@assets/1_1753967484019.jpg';
import renaissance2Background from '@assets/2_1753968437170.jpg';
import renaissance3Background from '@assets/3_1753969440536.jpg';
import renaissance4Background from '@assets/4_1753970362672.jpg';
import renaissance5Background from '@assets/5_1753971092200.jpg';
import modernIndustrialBackground from '@assets/9308ccaa-7183-42f2-9177-244cbffcd21a_1754150088918.jpg';
import modernWarBackground from '@assets/a2d2b8eb-d50d-407e-82a7-eb5483f00436_1754150398426.jpg';
import modernSpaceBackground from '@assets/a776307a-4606-4b40-bc36-a0ebddecf1f7_1754150956300.jpg';
import modernCityBackground from '@assets/5f3b9866-3b61-452b-9a27-781483dc6641_1754151338776.jpg';
import modernFutureBackground from '@assets/8ee63a02-f42c-4389-a97c-111f960cb959_1754155292255.jpg';
import galacticBackground from '@assets/f357fcbd-6fb1-4fa9-8e65-eb16da01e0c7_1754160427222.jpg';

// Xəritə bölümləri və özelliklər
const MAP_SECTIONS = [
  {
    id: 'primitive-1',
    title: 'İlkel Çağ - 1',
    bgColor: 'from-amber-900 via-orange-800 to-red-900',
    textColor: 'text-amber-100',
    features: [
      { id: 'gathering', name: 'Yiyecek Toplama', icon: Apple, unlocked: false, description: 'Doğada bulunan meyveleri, kökleri ve tohumları toplamayı öğren. Bu temel beceri sayesinde kabilenin hayatta kalması sağlanır. Mevsimsel besinlerin hangi zamanlarda toplandığı bilgisini edinirsin.', position: { x: 20, y: 25 }, cost: 0 },
      { id: 'cave', name: 'Mağara Barınağı', icon: Mountain, unlocked: false, description: 'Doğal mağaraları barınak olarak kullanma sanatını öğren. Soğuk ve yağmurdan korunmak için ideal güvenli alanlar yaratırsın. Yabanıl hayvanlardan korunma yöntemlerini keşfedersin.', position: { x: 50, y: 35 }, cost: 100 },
      { id: 'fire', name: 'Ateş Yakmak', icon: Flame, unlocked: false, description: 'Ateşi kəşf et və nəzarət altına al. İstilik və işıq əldə etmək üçün oddan istifadə et. Yemək bişirmək və heyvanları qorxutmaq üçün ateş yakmayı öğren.', position: { x: 80, y: 45 }, cost: 100 },
      { id: 'primitive_tools', name: 'İlkel Aletlər', icon: Pickaxe, unlocked: false, description: 'İlk aletləri kəşf et və hazırla. Həyatı asanlaşdırmaq üçün daş və ağacdan istifadə et. Məhsuldarlığı artırmaq və yeni imkanlar əldə etmək üçün basit aletler yapma.', position: { x: 35, y: 65 }, cost: 100 },
      { id: 'hunting', name: 'Avcılık', icon: Bone, unlocked: false, description: 'Heyvanları ovlamaq üçün strategiya hazırla. Qrup halində işləmək və ov texnikalarını inkişaf etdirmək. Qidanı təmin etmək və yaşamaq üçün avlama tekniklerini öğren.', position: { x: 70, y: 75 }, cost: 100 }
    ]
  },
  {
    id: 'primitive-2',
    title: 'İlkel Çağ - 2',
    bgColor: 'from-amber-900 via-orange-800 to-red-900',
    textColor: 'text-amber-100',
    features: [
      { id: 'stone_tools', name: 'Taş alətlərin inkişafı', icon: Hammer, unlocked: false, description: 'Taş aletlərin hazırlanması və inkişaf etdirilməsi. Daha effektiv və dayanıqlı aletlər yapmaq üçün daş işçiliği texnikalarını öyrən. Ovçuluq və günlük həyat üçün lazım olan əsas aletləri hazırla.', position: { x: 20, y: 25 }, cost: 120 },
      { id: 'gatherer_groups', name: 'Toplayıcı qruplar', icon: Apple, unlocked: false, description: 'Kiçik icmaların formalaşması və sosial strukturun yaradılması. Qrup halində məhsuldarlığı artırmaq və yaşama şansını yüksəltmək üçün təşkilati bacarıqlar. İcma həyatının əsaslarını qur.', position: { x: 50, y: 35 }, cost: 120 },
      { id: 'primitive_clothing', name: 'İlkin giyim tipleri', icon: Shirt, unlocked: false, description: 'Heyvan dərilərindən və təbii materiallardan geyim hazırlama. Hava şəraitinə qarşı qorunma və bədən ısısını saxlama üçün ilkin geyim formalarını kəşf et. Təbii materialları emal etməyi öyrən.', position: { x: 80, y: 45 }, cost: 120 },
      { id: 'language', name: 'Dil', icon: MessageCircle, unlocked: false, description: 'Əsas dil formalarının yaranması və səsli komunikasiya sisteminin inkişafı. Qrup üzvləri arasında koordinasiya və bilik ötürülməsi üçün dil strukturlarını formalaşdır. Şifahi ənənələrin başlanğıcı.', position: { x: 35, y: 65 }, cost: 120 },
      { id: 'fire_making', name: 'İbtidai İnanclar', icon: Star, unlocked: false, description: 'İlk inanc sistemlərinin və ruhi görüşlərin formalaşması. Təbii hadisələrə qarşı ruhi baxışların yaradılması və qəbilə daxilində inancların paylaşılması. Mənəvi həyatın başlanğıcı.', position: { x: 65, y: 75 }, cost: 120 }
    ]
  },
  {
    id: 'primitive-3',
    title: 'İlkel Çağ - 3',
    bgColor: 'from-amber-900 via-orange-800 to-red-900',
    textColor: 'text-amber-100',
    features: [
      { id: 'tribal_structure', name: 'Qəbilə strukturu', icon: Users, unlocked: false, description: 'Sosial sistemin ortaya çıxması və icma təşkilatının formalaşması. Liderlik, rol bölgüsü və qəbilə daxilində əməkdaşlıq prinsiplərinin yaradılması. Kollektiv həyatın təşkili.', position: { x: 20, y: 25 }, cost: 150 },
      { id: 'primitive_art', name: 'İlkel Sanat', icon: Palette, unlocked: false, description: 'Mağara və kaya duvarına eklenen resimler. İlk görsel ifadə formaları və mağara rəssamlığı sanatının yaradılması. Həyat təcrübələrinin və av səhnələrinin divar üzərində təsviri.', position: { x: 50, y: 35 }, cost: 150 },
      { id: 'hunting_traps', name: 'Ov tələləri', icon: Target, unlocked: false, description: 'Heyvanları ovlamaq üçün nəzərdə tutulmuş xüsusi tələlər və ovçuluq strategiyalarının inkişafı. Ovun effektivliyini artırmaq üçün çuxur və tor tələlərinin qurulması.', position: { x: 80, y: 45 }, cost: 150 },
      { id: 'shelters', name: 'Sığınacaqlar', icon: Home, unlocked: false, description: 'Mağara xaricində müvəqqəti sığınacaqlar. Hava şəraitindən qorunmaq üçün təbii materiallardan tikilən müvəqqəti barınaqlar və açıq havada gecələmə üçün köməkçi strukturlar.', position: { x: 35, y: 65 }, cost: 150 },
      { id: 'primitive_music', name: 'İlkel Müzik', icon: Music, unlocked: false, description: 'İlk musiqi aletlərinin yaradılması və ritmin kəşfi. Qəbilə mərasimlərində istifadə edilən sadə vurma aletləri və səs çıxarma texnikalarının inkişafı. Səsin kommunikasiya vasitəsi kimi istifadəsi.', position: { x: 70, y: 75 }, cost: 150 }
    ]
  },
  {
    id: 'primitive-4',
    title: 'İlkel Çağ - 4',
    bgColor: 'from-amber-900 via-orange-800 to-red-900',
    textColor: 'text-amber-100',
    features: [
      { id: 'primitive_trade', name: 'İlkel Ticaret', icon: Coins, unlocked: false, description: 'Mübadilə sistemi və əmtəə ticarətinin başlanğıcı. Qəbilələr arası mal mübadilə prinsipləri və ilk kommersiya əlaqələrinin yaradılması.', position: { x: 20, y: 25 }, cost: 175 },
      { id: 'division_of_labor', name: 'İş bölgüsü', icon: Users, unlocked: false, description: 'Qəbilə daxilində ixtisaslaşma və vəzifələrin bölünməsi. Hər kəsin müxtəlif sahələrdə məharətlərini inkişaf etdirməsi və kollektiv məhsuldarlığın artırılması.', position: { x: 50, y: 35 }, cost: 175 },
      { id: 'domestication', name: 'İlkel evcilleştirmə', icon: Dog, unlocked: false, description: 'İlkel heyvanların evcilləşdirilməsi və insan nəzarəti altına alınması. Vəhşi heyvanları tədricən insanlarla yaşamağa öyrətmək və onlardan faydalanmaq.', position: { x: 80, y: 45 }, cost: 175 },
      { id: 'flint_weapons', name: 'Çakmaktaşlı silahlar', icon: Sword, unlocked: false, description: 'Silahlaşdırmanın artırılması və daha effektiv döyüş alətlərinin hazırlanması. Çakmaktaşından keskin bıçaq və mızraq uclarının istehsalı.', position: { x: 35, y: 65 }, cost: 175 },
      { id: 'property', name: 'Mülkiyyət', icon: Shield, unlocked: false, description: 'Mülkiyyət anlayışı və torpaq anlaşmazlıqları. Şəxsi və qrup mülkiyyəti konsepsiyalarının yaranması və torpaq sahələri üzərində nəzarət.', position: { x: 70, y: 75 }, cost: 175 }
    ]
  },
  {
    id: 'primitive-5',
    title: 'İlkel Çağ - 5',
    bgColor: 'from-amber-900 via-orange-800 to-red-900',
    textColor: 'text-amber-100',
    features: [
      { id: 'adaptation', name: 'Adaptasyon', icon: RefreshCw, unlocked: false, description: 'Dəyişən şəraitlərə uyğunlaşma və çevrə dəyişikliklərinə adaptasiya. Yeni şəraitlərdə yaşama bacarıqlarının inkişafı və qəbilənin davamlılığını təmin etmək.', position: { x: 20, y: 25 }, cost: 200 },
      { id: 'primitive_crafts', name: 'İlkel Zanaat', icon: Wrench, unlocked: false, description: 'Əl işçiliyi və sənətkarlıq bacarıqlarının inkişafı. Təbii materiallardan faydalı əşyalar hazırlama və yaşam keyfiyyətini artıran alətlərin yaradılması.', position: { x: 50, y: 35 }, cost: 200 },
      { id: 'legends_birth', name: 'Efsanelerin Doğuşu', icon: BookOpen, unlocked: false, description: 'İlk miflərin və efsanələrin yaranması. Qəbilə tarixinin və kimlik formalaşmasının əsasını təşkil edən hekayələrin yaradılması və ötürülməsi.', position: { x: 80, y: 45 }, cost: 200 },
      { id: 'coordinated_hunting', name: 'Koordinasiyalı Avcılık', icon: Crosshair, unlocked: false, description: 'Böyük qrup halında təşkil olunmuş ov strategiyaları. Kompleks planlama və əməkdaşlıq tələb edən iri heyvan ovçuluğu texnikalarının inkişafı.', position: { x: 35, y: 65 }, cost: 200 },
      { id: 'leadership', name: 'Liderlik', icon: Crown, unlocked: false, description: 'Qəbilə rəhbərliyi və sosial təşkilatlanma. Kollektiv qərarlar almaq və icmanı yönlendirmək üçün liderlik strukturlarının formalaşması.', position: { x: 70, y: 75 }, cost: 200 }
    ]
  },
  {
    id: 'bronze',
    title: 'Tunc Çağı',
    bgColor: 'from-yellow-700 via-amber-600 to-orange-700',
    textColor: 'text-yellow-100',
    features: [
      { id: 'bronze_tools', name: 'Tunc Aletlər', icon: Pickaxe, unlocked: false, description: 'Metal işçiliyi', position: { x: 15, y: 15 }, cost: 1500 },
      { id: 'pottery', name: 'Keramika', icon: Mountain, unlocked: false, description: 'Çömlek sanatı', position: { x: 35, y: 30 }, cost: 1600 },
      { id: 'writing', name: 'Yazı', icon: Bone, unlocked: false, description: 'İlk yazı sistemi', position: { x: 55, y: 50 }, cost: 1700 },
      { id: 'trade', name: 'Ticarət', icon: Coins, unlocked: false, description: 'Malların mübadələsi', position: { x: 75, y: 70 }, cost: 1800 },
      { id: 'wheel', name: 'Təkər', icon: Crown, unlocked: false, description: 'Nəqliyyat inqilabı', position: { x: 45, y: 85 }, cost: 1900 }
    ]
  },
  {
    id: 'iron',
    title: 'Dəmir Çağı',
    bgColor: 'from-gray-700 via-slate-600 to-zinc-700',
    textColor: 'text-gray-100',
    features: [
      { id: 'iron_tools', name: 'Dəmir Aletlər', icon: Pickaxe, unlocked: false, description: 'Güclü metal işlər', position: { x: 25, y: 25 }, cost: 2000 },
      { id: 'fortifications', name: 'Qala', icon: Mountain, unlocked: false, description: 'Müdafiə strukturları', position: { x: 45, y: 45 }, cost: 2200 },
      { id: 'currency', name: 'Pul', icon: Coins, unlocked: false, description: 'Vahid dəyər sistemi', position: { x: 65, y: 65 }, cost: 2400 },
      { id: 'roads', name: 'Yollar', icon: Footprints, unlocked: false, description: 'Nəqliyyat şəbəkəsi', position: { x: 85, y: 85 }, cost: 2600 },
      { id: 'empire', name: 'İmperiya', icon: Crown, unlocked: false, description: 'Böyük dövlətlər', position: { x: 55, y: 95 }, cost: 2800 }
    ]
  }
];

// Antik Mısır Xəritə Bölümləri - İlkel Çağ strukturunu kopyalayır
const ANCIENT_EGYPT_SECTIONS = [
  {
    id: 'egypt-1',
    title: 'Antik Mısır - 1',
    bgColor: 'from-yellow-600 via-amber-500 to-orange-400',
    textColor: 'text-yellow-100',
    features: [
      { id: 'nile_farming', name: 'Nil Çiftçiliği', icon: Wheat, unlocked: false, description: 'Nil çayının məhsuldar sahillərində kənd təsərrüfatının inkişafı. Su kanalları və suvarma sistemləri sayəsində bol məhsul yetişdirmək. Sənayi inkişafının təməlini qoyan kənd təsərrüfatı.', position: { x: 20, y: 25 }, cost: 220 },
      { id: 'irrigation_systems', name: 'Suvarma sistemləri', icon: Droplets, unlocked: false, description: 'Nil çayının sularını tarlaları sulamaq üçün istifadə edən kanallar və su sistemi. Su bölgüsü və kənd təsərrüfatının inkişafında mühüm rol oynayan mühəndislik sistemi.', position: { x: 50, y: 35 }, cost: 220 },
      { id: 'hieroglyphs', name: 'Heroqliflər', icon: ScrollText, unlocked: false, description: 'Misirlərın qədim yazı sistemi və dini mətnlərin yaradılması. Məbəd divarlarında və papirus üzərində yazılan müqəddəs mətnlər. Bilik və mədəniyyətin ötürülməsi üçün yazı sistemi.', position: { x: 80, y: 45 }, cost: 220 },
      { id: 'pyramids', name: 'Piramidalar', icon: Triangle, unlocked: false, description: 'Fironların əbədi məqbərələri və mühəndislik möcüzələri. Böyük memarların tikintisi və daş işçiliyi texnikalarının inkişafı. Antik dünyanın ən möhtəşəm tikintilərindən biri.', position: { x: 35, y: 65 }, cost: 220 },
      { id: 'pharaoh', name: 'Firavun', icon: Eye, unlocked: false, description: 'İlahi səlahiyyətlər qazanan padşah sistemı və mərkəzi dövlət idarəsi. Fironların tanrı kimi tapılması və güclü monarxiya sisteminin qurulması.', position: { x: 70, y: 75 }, cost: 220 }
    ]
  },
  {
    id: 'egypt-2',
    title: 'Antik Mısır - 2',
    bgColor: 'from-yellow-600 via-amber-500 to-orange-400',
    textColor: 'text-yellow-100',
    features: [
      { id: 'gods_system', name: 'Tanrılar Sistemi', icon: Sun, unlocked: false, description: 'Ra, Osiris, Isis və digər tanrıların tapınılması. Çoxsaylı tanrılar sistemi və dini hierarxiya. Mısır panteonunun formalaşması və dini inancların təşkilatlanması.', position: { x: 20, y: 25 }, cost: 240 },
      { id: 'temple_construction', name: 'Məbəd Tikintisi', icon: Building2, unlocked: false, description: 'Böyük dini məbədlərin tikintisi və memarlıq sənəti. Tanrılara həsr edilmiş müqəddəs tikintilər və dini mərasimlərin icra edildiği məkanlar.', position: { x: 50, y: 35 }, cost: 240 },
      { id: 'egyptian_law', name: 'Mısır Hüququ', icon: Scale, unlocked: false, description: 'Ədalət sistemi və hüquqi qanunların yaradılması. Firon hakimiyyəti altında məhkəmə prosedurları və sosial nizamın təmin edilməsi.', position: { x: 80, y: 45 }, cost: 240 },
      { id: 'egyptian_art', name: 'Mısır Sənəti', icon: Brush, unlocked: false, description: 'Məbəd və məqbərə divarlarında rəsm sənəti. Hieratik üslub və mükəmməl heykəltəraşlıq. Mısır sənətinin xarakterik xüsusiyyətləri və estetik prinsipləri.', position: { x: 35, y: 65 }, cost: 240 },
      { id: 'trade_ships', name: 'Ticarət Gəmiləri', icon: Ship, unlocked: false, description: 'Nil çayı və Aralıq dənizi üzərində ticarət gəmilərinin istifadəsi. Dəniz ticarəti və uzaq məsafələrə mal daşıma imkanları. Beynəlxalq iqtisadi əlaqələrin inkişafı.', position: { x: 70, y: 75 }, cost: 240 }
    ]
  },
  {
    id: 'egypt-3',
    title: 'Antik Mısır - 3',
    bgColor: 'from-yellow-600 via-amber-500 to-orange-400',
    textColor: 'text-yellow-100',
    features: [
      { id: 'goldwork', name: 'Xeops Pramidi', icon: Pyramid, unlocked: false, description: 'Böyük Xeops Pramidinin tikintisi və Qiza kompleksinin yaradılması. Qədim dünyanın yeddi möcüzəsindən biri olan bu möhtəşəm tikintilərin inşası.', position: { x: 20, y: 25 }, cost: 260 },
      { id: 'medical_plants', name: 'Antik krallığın çöküşü', icon: TrendingDown, unlocked: false, description: 'Köhnə Krallığın sonu və mərkəzi hakimiyyətin zəifləməsi. Fironların gücünün azalması və bölgələr arası qarşıdurmanın başlanması.', position: { x: 50, y: 35 }, cost: 260 },
      { id: 'regular_army', name: 'Orta Krallıq', icon: TrendingUp, unlocked: false, description: 'Orta Krallığın qurulması və Mısırın yenidən birləşdirilməsi. Mərkəzi hakimiyyətin bərpası və dövlətin yenidən gücləndirilməsi.', position: { x: 80, y: 45 }, cost: 260 },
      { id: 'war_chariots', name: 'Senusret dövrü', icon: RefreshCw, unlocked: false, description: 'Senusret dinastiyasının hakimiyyəti və Mısırın ən güclü dövrü. Hakimiyyət dəyişməsi və yeni idarəetmə sisteminin qurulması.', position: { x: 35, y: 65 }, cost: 260 },
      { id: 'kadesh_treaty', name: 'Hysksos işğalı', icon: Axe, unlocked: false, description: 'Hyksosların Mısırı işğal etməsi və xarici hakimiyyətin qurulması. Mısır tarixində xarici güclər tərəfindən idarə edilən dövr.', position: { x: 70, y: 75 }, cost: 260 }
    ]
  },
  {
    id: 'egypt-4',
    title: 'Antik Mısır - 4',
    bgColor: 'from-yellow-600 via-amber-500 to-orange-400',
    textColor: 'text-yellow-100',
    features: [
      { id: 'markets', name: 'Qızıl işləmə', icon: CircleDollarSign, unlocked: false, description: 'Qızıl mədənlərinin işlənməsi və qiymətli metal sənətkarlığının inkişafı. Fironların zərgərlik və qızıl əşyalarının hazırlanması.', position: { x: 20, y: 25 }, cost: 280 },
      { id: 'ship_trade', name: 'Tibbi bitkilər', icon: Leaf, unlocked: false, description: 'Müalicə məqsədləri üçün tibbi bitkilərin yetişdirilməsi və istifadəsi. Mısır həkimlərinin bitkisel dərmanlar hazırlaması.', position: { x: 50, y: 35 }, cost: 280 },
      { id: 'caravans', name: 'Nizami Ordu', icon: Shield, unlocked: false, description: 'Peşəkar ordu qüvvələrinin yaradılması və nizami hərbi təşkilatın qurulması. Mısırın hərbi gücünün artırılması.', position: { x: 80, y: 45 }, cost: 280 },
      { id: 'currency', name: 'Döyüş arabaları', icon: Crosshair, unlocked: false, description: 'Döyüş arabalarının istehsalı və hərbi məqsədlərdə istifadəsi. Mısır ordusunun mexanikləşdirilməsi və döyüş qabiliyyətinin gücləndirilməsi.', position: { x: 35, y: 65 }, cost: 280 },
      { id: 'nile_transport', name: 'Kadeş anlaşması', icon: Handshake, unlocked: false, description: 'Hitit İmperiyası ilə bağlanan Kadeş sülh müqaviləsi. Tarixdə ilk yazılı beynəlxalq sülh anlaşması və diplomatik münasibətlər.', position: { x: 70, y: 75 }, cost: 280 }
    ]
  },
  {
    id: 'egypt-5',
    title: 'Antik Mısır - 5',
    bgColor: 'from-yellow-600 via-amber-500 to-orange-400',
    textColor: 'text-yellow-100',
    features: [
      { id: 'temples', name: 'Abu Simbel', icon: Mountain, unlocked: false, description: 'II Ramsesə həsr edilmiş möhtəşəm qaya məbədlərinin tikintisi. Nubiyadakı Abu Simbel kompleksi və böyük firavun heykəllərinin yaradılması.', position: { x: 20, y: 25 }, cost: 300 },
      { id: 'gods', name: 'Dəniz xalqları', icon: Swords, unlocked: false, description: 'Dəniz xalqlarının Mısıra hücumları və hərbi münaqişələr. Yeni döyüş texnikalarına qarşı mübarizə və Mısır müdafiəsinin təşkili.', position: { x: 50, y: 35 }, cost: 300 },
      { id: 'afterlife', name: 'Aton inancı', icon: Sunrise, unlocked: false, description: 'IV Amenhotep (Akhenaton) tərəfindən başladılan monotist dini reforma. Tək tanrı Aton inancının daxil edilməsi və dini sistemin dəyişdirilməsi.', position: { x: 80, y: 45 }, cost: 300 },
      { id: 'priesthood', name: 'Kleopatra', icon: Crown, unlocked: false, description: 'Sonuncu Mısır firavunu Kleopatranın hakimiyyəti. Roma ilə münasibətləri və Mısır müstəqilliyini qoruma cəhdləri.', position: { x: 35, y: 65 }, cost: 300 },
      { id: 'book_dead', name: 'Roma İşğalı', icon: Flag, unlocked: false, description: 'Romalıların Mısırı tam olaraq işğal etməsi və qədim Mısır sivilizasiyasının sonu. Mısırın Roma İmperiyasının vilayəti halına gəlməsi.', position: { x: 70, y: 75 }, cost: 300 }
    ]
  }
];

// Antik Roma Bölümləri - Antik Mısır kimi 5 səhifə strukturu
const ANCIENT_ROME_SECTIONS = [
  {
    id: 'rome-1',
    title: 'Antik Roma - 1',
    bgColor: 'from-red-600 via-rose-500 to-pink-600',
    textColor: 'text-red-100',
    features: [
      { id: 'seven_hills', name: 'Romanın qurulması', icon: Building2, unlocked: false, description: 'Roma şəhərinin yeddi təpə üzərində qurulması və coğrafi üstünlüklərin istifadəsi. Tiber çayının kənarında strateji mövqe və şəhər təməlinin qoyulması.', position: { x: 20, y: 25 }, cost: 320 },
      { id: 'republic', name: 'Forum Romanum', icon: Home, unlocked: false, description: 'Roma şəhərinin mərkəzində Forum Romanumun tikintisi. İctimai həyatın mərkəzi olaraq ticarət, siyasət və sosial əlaqələrin inkişafı.', position: { x: 50, y: 35 }, cost: 320 },
      { id: 'legions', name: 'Senat', icon: Users, unlocked: false, description: 'Roma Senatının qurulması və dövlət idarəçiliyi sisteminin əsaslarının formalaşması. Respublika dövründə aristokratik idarəetmə strukturu.', position: { x: 80, y: 45 }, cost: 320 },
      { id: 'roads_system', name: 'Yol Sistemi', icon: Footprints, unlocked: false, description: 'Bütün yolların Romaya aparması prinsipi ilə nəqliyyat şəbəkəsinin qurulması. İmperatorluğun idarə edilməsi üçün yol infrastrukturu.', position: { x: 35, y: 65 }, cost: 320 },
      { id: 'senate', name: 'İlkin Hüquq sistemi', icon: Scale, unlocked: false, description: 'On İki Lövhə Qanunu və ilk yazılı hüquq normalarının yaradılması. Roma hüququnun təməlinin qoyulması və ədalət sisteminin inkişafı.', position: { x: 70, y: 75 }, cost: 320 }
    ]
  },
  {
    id: 'rome-2',
    title: 'Antik Roma - 2',
    bgColor: 'from-red-600 via-rose-500 to-pink-600',
    textColor: 'text-red-100',
    features: [
      { id: 'aqueducts', name: 'Pater Famillias', icon: User, unlocked: false, description: 'Roma ailəsinin başında duran atanın mütləq hakimiyyəti və ailə strukturunun əsasları. Ata hakimiyyəti və ailə nizamının Roma cəmiyyətindəki rolu.', position: { x: 20, y: 25 }, cost: 340 },
      { id: 'colosseum', name: 'Panteon', icon: Home, unlocked: false, description: 'Bütün tanrılar üçün tikilmiş böyük məbəd və Roma memarlığının möcüzəsi. Gümbəz texnologiyasının mükəmməl nümunəsi və mühəndislik bacarığı.', position: { x: 50, y: 35 }, cost: 340 },
      { id: 'forum', name: 'Respublika', icon: Check, unlocked: false, description: 'Xalqın hakimiyyəti prinsipi və demokratik idarəetmə sisteminin əsasları. Səs vermə hüququ və vətəndaşlıq məfhumunun inkişafı.', position: { x: 80, y: 45 }, cost: 340 },
      { id: 'caesar', name: 'Kartaca müharibələri', icon: Swords, unlocked: false, description: 'Roma və Kartaca arasında Aralıq dənizinə hökmranlıq uğrunda aparılan üç böyük müharibə. Hannibalın Alplardan keçməsi və Roma imperatorluğunun genişlənməsi.', position: { x: 35, y: 65 }, cost: 340 },
      { id: 'expansion', name: 'Ərazi Genişlənməsi', icon: Sword, unlocked: false, description: 'Aralıq dənizi ətrafında hökmranlığın qurulması və imperatorluq ərazilərinin genişləndirilməsi.', position: { x: 70, y: 75 }, cost: 340 }
    ]
  },
  {
    id: 'rome-3',
    title: 'Antik Roma - 3',
    bgColor: 'from-red-600 via-rose-500 to-pink-600',
    textColor: 'text-red-100',
    features: [
      { id: 'empire', name: 'Roma Dəniz Gücü', icon: Ship, unlocked: false, description: 'Aralıq dənizində nəhəng döyüş donanmasının qurulması və dəniz ticarət yollarının nəzarəti. Roma gəmilərinin üstünlüyü.', position: { x: 20, y: 25 }, cost: 360 },
      { id: 'pax_romana', name: 'Legion Sistemi', icon: Shield, unlocked: false, description: 'Roma legionlarının təşkili və hərbi nizamın mükəmməlləşdirilməsi. Peşəkar əsgər təlimi və döyüş taktikası.', position: { x: 50, y: 35 }, cost: 360 },
      { id: 'christianity', name: 'Roma Hamamları', icon: Building2, unlocked: false, description: 'İctimai hamamların tikintisi və sosial həyatın inkişafı. Termalar şəhər həyatının mərkəzi kimi.', position: { x: 80, y: 45 }, cost: 360 },
      { id: 'architecture', name: 'İmperiyaya Keçid', icon: Crown, unlocked: false, description: 'Respublikadan imperatorluğa keçid prosesi və Augustus hakimiyyətinin qurulması. Roma imperatorluq tacının simvolu.', position: { x: 35, y: 65 }, cost: 360 },
      { id: 'law', name: 'Yuli Sezar', icon: User, unlocked: false, description: 'Böyük sərkərdə və siyasətçi Yuli Sezarın Roma tarixindəki rolu. Diktatora çevrilmə və Roma dəyişikliklərinin əsası.', position: { x: 70, y: 75 }, cost: 360 }
    ]
  },
  {
    id: 'rome-4',
    title: 'Antik Roma - 4',
    bgColor: 'from-red-600 via-rose-500 to-pink-600',
    textColor: 'text-red-100',
    features: [
      { id: 'constantine', name: 'İmperator Avqust', icon: User, unlocked: false, description: 'İlk Roma imperatoru Avqustun hakimiyyəti və Pax Romana dövrünün başlanğıcı. Roma imperatorluq sisteminin təsisi və dövlətin möhkəmləndirilməsi.', position: { x: 20, y: 25 }, cost: 380 },
      { id: 'constantinople', name: 'Pax Romana', icon: Bird, unlocked: false, description: 'Roma sülhü dövrü və imperatorluğun ən parlaq çağı. 200 il davam edən sülh dövrü və mədəniyyətin çiçəklənməsi.', position: { x: 50, y: 35 }, cost: 380 },
      { id: 'split_empire', name: 'Roma Mühəndisliyi', icon: Hammer, unlocked: false, description: 'Roma mühəndislərinin böyük tikintiləri və texniki nailiyyətləri. Yol, körpü və kanalizasiya sistemlərinin inşası.', position: { x: 80, y: 45 }, cost: 380 },
      { id: 'barbarian_invasions', name: 'Colosseum', icon: Building2, unlocked: false, description: 'Roma Kolosseumunun tikintisi və gladiator oyunlarının təşkili. İmperatorluğun ən böyük amfiteatrı və xalq əyləncələri.', position: { x: 35, y: 65 }, cost: 380 },
      { id: 'culture_spread', name: 'Gladiator Döyüşləri', icon: Swords, unlocked: false, description: 'Gladiatorların arenada döyüşləri və xalq əyləncələrinin təşkili. Roma imperatorluğunda ən məşhur spectacle növü.', position: { x: 70, y: 75 }, cost: 380 }
    ]
  },
  {
    id: 'rome-5',
    title: 'Antik Roma - 5',
    bgColor: 'from-red-600 via-rose-500 to-pink-600',
    textColor: 'text-red-100',
    features: [
      { id: 'fall_rome', name: 'Xristianlığın Yayılması', icon: Cross, unlocked: false, description: 'Xristianlığın Roma İmperatorluğunda yayılması və rəsmi din kimi qəbul edilməsi. Milano Fərmanı və dini azadlıq.', position: { x: 20, y: 25 }, cost: 400 },
      { id: 'byzantine', name: 'İmperiyanın Parçalanması', icon: Swords, unlocked: false, description: 'Roma İmperatorluğunun Şərq və Qərb olmaqla iki hissəyə bölünməsi. İdarəetmə məsələləri və siyasi parçalanma.', position: { x: 50, y: 35 }, cost: 400 },
      { id: 'legacy_law', name: 'Konstantinopol', icon: Sparkle, unlocked: false, description: 'Yeni Roma olaraq Konstantinopolun qurulması və şərq paytaxtının yaradılması. Strateji yerləşmə və şəhərin əhəmiyyəti.', position: { x: 80, y: 45 }, cost: 400 },
      { id: 'language_influence', name: 'Böyük Köç', icon: Footprints, unlocked: false, description: 'Xalqların Böyük Köçü və barbar qəbilələrinin Roma ərazilərinə hərəkəti. Miqrasiya prosesləri və etnik dəyişikliklər.', position: { x: 35, y: 65 }, cost: 400 },
      { id: 'architectural_legacy', name: 'Qərbi Romanın Süqutu', icon: TrendingDown, unlocked: false, description: '476-cı ildə Qərb Roma İmperatorluğunun sonu və Odoakerin hakimiyyəti. Antik dövrün sonu və orta əsrlərin başlanğıcı.', position: { x: 70, y: 75 }, cost: 400 }
    ]
  }
];

// Antik Çin Xəritə Bölümləri - Antik Mısır strukturunu kopyalayır
const ANCIENT_CHINA_SECTIONS = [
  {
    id: 'china-1',
    title: 'Antik Çin - 1',
    bgColor: 'from-purple-600 via-violet-500 to-indigo-600',
    textColor: 'text-purple-100',
    features: [
      { id: 'xia_dynasty', name: 'Xia Sülaləsi', icon: Crown, unlocked: false, description: 'Çinin ilk mənəvi sülalə sistemi və mərkəzi hakimiyyətin əsaslarının qoyulması', position: { x: 20, y: 25 }, cost: 420 },
      { id: 'dynasties', name: 'Sülalə Sistemi', icon: User, unlocked: false, description: 'İmperator hakimiyyəti və sülalələrin bir-birini əvəz etməsi sistemi', position: { x: 50, y: 35 }, cost: 420 },
      { id: 'writing_chinese', name: 'Çin Yazısı', icon: PenTool, unlocked: false, description: 'İdeoqrafik yazı sisteminin inkişafı və kalirgrafiya sənəti', position: { x: 80, y: 45 }, cost: 420 },
      { id: 'spring_autumn', name: 'Yaz və Payız dövrü', icon: RefreshCw, unlocked: false, description: 'Çin tarixindəki dəyişikliklər dövrü və çoxsaylı kiçik dövlətlərin mübarizəsi', position: { x: 35, y: 65 }, cost: 420 },
      { id: 'confucian_ethics', name: 'Konfusiçilik', icon: Heart, unlocked: false, description: 'Konfütsiyusun əxlaq və ictimai nizamla bağlı fəlsəfi təlimatları', position: { x: 70, y: 75 }, cost: 420 }
    ]
  },
  {
    id: 'china-2',
    title: 'Antik Çin - 2',
    bgColor: 'from-purple-600 via-violet-500 to-indigo-600',
    textColor: 'text-purple-100',
    features: [
      { id: 'daoism', name: 'Daoizm', icon: Circle, unlocked: false, description: 'Lao Tzunun fəlsəfəsi və təbii harmoniya', position: { x: 20, y: 25 }, cost: 440 },
      { id: 'war_art', name: 'Savaş Sanatı', icon: Book, unlocked: false, description: 'Sun Tzunun hərbi strategiya kitabı və döyüş taktikası', position: { x: 50, y: 35 }, cost: 440 },
      { id: 'china_unification', name: 'Çinin Birləşməsi', icon: Merge, unlocked: false, description: 'Qin Şi Huanqı tərəfindən Çinin vahid imperatorluğa çevrilməsi', position: { x: 80, y: 45 }, cost: 440 },
      { id: 'great_wall_construction', name: 'Çin Səddinin tikilməsi', icon: Shield, unlocked: false, description: 'Böyük müdafiə divarının tikintisi və sərhəd qorunması', position: { x: 35, y: 65 }, cost: 440 },
      { id: 'unified_writing', name: 'Vahid Yazı sistemi', icon: FileText, unlocked: false, description: 'Bütün imperatorluqda vahid yazı sisteminin tətbiqi', position: { x: 70, y: 75 }, cost: 440 }
    ]
  },
  {
    id: 'china-3',
    title: 'Antik Çin - 3',
    bgColor: 'from-purple-600 via-violet-500 to-indigo-600',
    textColor: 'text-purple-100',
    features: [
      { id: 'terracotta', name: 'Terrakota Ordusu', icon: Sword, unlocked: false, description: 'İmperator Qin Şi Huanqın məqbərəsi və heykəltəraşlıq', position: { x: 20, y: 25 }, cost: 460 },
      { id: 'bureaucracy', name: 'Han Sülaləsi', icon: Crown, unlocked: false, description: 'Çin tarixinin ən uzun və güclü sülaləsi, mərkəzi hakimiyyət sistemi', position: { x: 50, y: 35 }, cost: 460 },
      { id: 'silk_road', name: 'İpək Yolu', icon: DollarSign, unlocked: false, description: 'Şərq-Qərb arasında ticarət yolu və mədəni mübadilə', position: { x: 80, y: 45 }, cost: 460 },
      { id: 'martial_arts', name: 'Tarixçi Qeydləri (Sima Qian)', icon: Scroll, unlocked: false, description: 'Çin tarixinin ilk sistematik yazılması və kronik müəlliflik', position: { x: 35, y: 65 }, cost: 460 },
      { id: 'medicine_traditional', name: 'Kağızın Kəşfi', icon: FileText, unlocked: false, description: 'Yazı və kitab çapının inkişafı üçün kağızın ixtira edilməsi', position: { x: 70, y: 75 }, cost: 460 }
    ]
  },
  {
    id: 'china-4',
    title: 'Antik Çin - 4',
    bgColor: 'from-purple-600 via-violet-500 to-indigo-600',
    textColor: 'text-purple-100',
    features: [
      { id: 'porcelain', name: 'Çini Keramika', icon: Package, unlocked: false, description: 'İncə keramika sənəti və dünyaca məşhur çini istehsalı', position: { x: 20, y: 25 }, cost: 480 },
      { id: 'rebellion_yellow', name: 'Böyük Üsyan', icon: Flame, unlocked: false, description: 'Çin tarixinin böyük kənd üsyanı və xalq hərəkatı', position: { x: 50, y: 35 }, cost: 480 },
      { id: 'red_cliff', name: 'Red Cliff Döyüşü', icon: Swords, unlocked: false, description: 'Çin tarixinin məşhur döyüşü və hərbi strategiya', position: { x: 80, y: 45 }, cost: 480 },
      { id: 'buddhist_temples', name: 'Budist məbədləri', icon: Building2, unlocked: false, description: 'Memarlıqda Budizmin inkişafı və Pagoda tikintisi', position: { x: 35, y: 65 }, cost: 480 },
      { id: 'reunification', name: 'Yenidən Birləşmə', icon: RefreshCw, unlocked: false, description: 'Jin sülaləsinin birləşdirməsi və imperatorluğun bərpası', position: { x: 70, y: 75 }, cost: 480 }
    ]
  },
  {
    id: 'china-5',
    title: 'Antik Çin - 5',
    bgColor: 'from-purple-600 via-violet-500 to-indigo-600',
    textColor: 'text-purple-100',
    features: [
      { id: 'iron_production', name: 'Dəmir İstehsalı', icon: Hammer, unlocked: false, description: 'Dəmir istehsalının inkişafı və metal texnologiyaları', position: { x: 20, y: 25 }, cost: 500 },
      { id: 'sixteen_kingdoms', name: '16 Krallıq Dövrü', icon: Split, unlocked: false, description: 'Çin tarixinin parçalanma və qarşıdurma dövrü', position: { x: 50, y: 35 }, cost: 500 },
      { id: 'north_south_dynasties', name: 'Şimal və Cənub Sülalələri', icon: Merge, unlocked: false, description: 'Çin tarixində iki paralel sülaləsi və bölünmə dövrü', position: { x: 80, y: 45 }, cost: 500 },
      { id: 'tea_culture', name: 'Çay Mədəniyyəti', icon: Coffee, unlocked: false, description: 'Çay içmə ənənəsi və sosial mədəniyyətin formalaşması', position: { x: 35, y: 65 }, cost: 500 },
      { id: 'shan_shui_literature', name: 'Shan Shui Ədəbiyyatı', icon: Book, unlocked: false, description: 'Dağ və su mövzulu ədəbiyyat və şeir ənənələri', position: { x: 70, y: 75 }, cost: 500 }
    ]
  }
];

// Orta Çağ Şərq Bölümləri - Antik Roma ilə eyni struktur, sarımtıl rəng
const MIDDLE_AGE_EAST_SECTIONS = [
  {
    id: 'middle-east-1',
    title: 'Orta Çağ Şərq - 1',
    bgColor: 'from-yellow-600 via-amber-500 to-orange-600',
    textColor: 'text-yellow-100',
    features: [
      { id: 'empire_weakness', name: 'İmperiyaların zəifləməsi', icon: Swords, unlocked: false, description: 'Bizans və Sasani imperiyalarının 628-ci ildə uzun müharibələrdən sonra zəifləməsi. Bu vəziyyət Ərəb yürüşlərinin başlanğıcı üçün əlverişli şərait yaratmışdır.', position: { x: 20, y: 25 }, cost: 520 },
      { id: 'islam_religion_rise', name: 'İslamın yaranması', icon: CrescentIcon, unlocked: false, description: 'Ərəbistanda yeni dinin - İslamın yaranması və Həzrət Məhəmmədin peyğəmbər göndərilməsi. Monoteist din kimi İslamın təməlləri və ilk müsəlman icmasının formalaşması.', position: { x: 50, y: 35 }, cost: 520 },
      { id: 'caliphate_system', name: 'Xəlifə Sistemi', icon: Crown, unlocked: false, description: 'Peyğəmbərdən sonra İslam dövlətinin idarə edilməsi üçün xəlifəlik sisteminin qurulması. İlk dörd xəlifənin dövründə dövlət strukturunun formalaşması.', position: { x: 80, y: 45 }, cost: 520 },
      { id: 'rashidun_caliphate', name: 'Rəşidi Xəlifələr', icon: Crown, unlocked: false, description: 'İlk dörd xəlifənin dövründə İslam dövlətinin genişlənməsi və idarə sisteminin möhkəmlənməsi. Ərəb ordularının böyük fəthlər dövrü.', position: { x: 35, y: 65 }, cost: 520 },
      { id: 'islamic_conquests', name: 'İslam Fəthləri', icon: Flag, unlocked: false, description: 'İslam ordularının Orta Şərq, Şimali Afrika, İspaniya və Mərkəzi Asiyaya qədər böyük coğrafi fəthlər həyata keçirməsi.', position: { x: 70, y: 75 }, cost: 520 }
    ]
  },
  {
    id: 'middle-east-2',
    title: 'Orta Çağ Şərq - 2',
    bgColor: 'from-yellow-600 via-amber-500 to-orange-600',
    textColor: 'text-yellow-100',
    features: [
      { id: 'umayyad_caliphate', name: 'Əməvi Xəlifəliyi', icon: Crown, unlocked: false, description: 'Dəməşqdə mərkəzi olan Əməvi Xəlifəliyinin qurulması və İslam dünyasının birləşdirilməsi. Böyük memarlıq əsərlərinin tikintisi.', position: { x: 20, y: 25 }, cost: 540 },
      { id: 'spain_conquest', name: 'İspaniya fəthi', icon: Swords, unlocked: false, description: 'Müsəlman orduların İber yarımadasını fəth etməsi və Əndəlus İslam dövlətinin qurulması. Avropa ilə İslam dünyası arasında mədəni körpü.', position: { x: 50, y: 35 }, cost: 540 },
      { id: 'house_wisdom', name: 'Beyt əl-Hikmə', icon: BookOpen, unlocked: false, description: 'Bağdadda qurulmuş böyük kitabxana və tərcümə mərkəzi. Yunan fəlsəfəsinin və elminin Ərəb dilinə tərcümə edilməsi və qorunması.', position: { x: 80, y: 45 }, cost: 540 },
      { id: 'abbasid_caliphate', name: 'Abbasi Xəlifəliyi', icon: Crown, unlocked: false, description: 'Bağdadda mərkəzi olan Abbasi Xəlifəliyinin yaradılması. İslam dünyasında elm və mədəniyyətin çiçəkləndiyi Qızıl Əsr dövrünün başlanğıcı.', position: { x: 35, y: 65 }, cost: 540 },
      { id: 'baghdad_founding', name: 'Bağdad', icon: Building2, unlocked: false, description: 'Abbasi xəlifəsi Mənsur tərəfindən "Salam şəhəri" adı ilə qurulmuş paytaxt. Dünyanın ən böyük və ən zəngin şəhərlərindən birinə çevrildi.', position: { x: 70, y: 75 }, cost: 540 }
    ]
  },
  {
    id: 'middle-east-3',
    title: 'Orta Çağ Şərq - 3',
    bgColor: 'from-yellow-600 via-amber-500 to-orange-600',
    textColor: 'text-yellow-100',
    features: [
      { id: 'translation_movement', name: 'Tərcümə hərəkatı', icon: Book, unlocked: false, description: 'Yunan, Fars və Hind elmlərinin Ərəb dilinə tərcümə edilməsi hərəkatı. Böyük tərcümə mərkəzlərinin qurulması və elmi ədəbiyyatın yayılması.', position: { x: 20, y: 25 }, cost: 560 },
      { id: 'agricultural_revolution', name: 'İslam İnqilabı', icon: Wheat, unlocked: false, description: 'İslam dünyasında kənd təsərrüfatının inkişafı və yeni suvarma texnologiyalarının tətbiqi. Məhsuldarlığın artırılması və kənd sisteminin modernləşdirilməsi.', position: { x: 50, y: 35 }, cost: 560 },
      { id: 'andalusia', name: 'Endülüs', icon: Flag, unlocked: false, description: 'Endülüs Əməvilərinin qurulması. İspaniyada müstəqil İslam dövlətinin yaradılması və Qərb İslam mədəniyyətinin çiçəklənməsi.', position: { x: 80, y: 45 }, cost: 560 },
      { id: 'fatimid_rule', name: 'Fatımi hakimiyyəti', icon: Crown, unlocked: false, description: 'Fatımilərin Misirdə Hakimiyyəti. Şiə Fatımi sülaləsinin Misir və Şimali Afrikada hakimiyyət qurması və Qahirənin böyük mərkəzə çevrilməsi.', position: { x: 35, y: 65 }, cost: 560 },
      { id: 'trade_routes', name: 'Ticarət Yolları', icon: Footprints, unlocked: false, description: 'İpək Yolu və başqa ticarət marşrutlarının nəzarəti. Şərq və Qərb arasında ticarət əlaqələrinin inkişafı və iqtisadi çiçəklənmə.', position: { x: 70, y: 75 }, cost: 560 }
    ]
  },
  {
    id: 'middle-east-4',
    title: 'Orta Çağ Şərq - 4',
    bgColor: 'from-yellow-600 via-amber-500 to-orange-600',
    textColor: 'text-yellow-100',
    features: [
      { id: 'seljuk_rise', name: 'Səlcuqların Yüksəlişi', icon: Sword, unlocked: false, description: 'Türk Səlcuqlarının Anadolu və Orta Şərqdə güclənməsi. Bizans İmperatorluğuna qarşı böyük zəfərlər və yeni dövlətin qurulması.', position: { x: 20, y: 25 }, cost: 580 },
      { id: 'manzikert_battle', name: 'Malazgird Döyüşü', icon: Swords, unlocked: false, description: '1071-ci ildə Sultan Alparslanın Bizans İmperatoru Diogenə qarşı qazandığı tarixi zəfər. Anadolunun Türklər tərəfindən fəthinə yol açan böyük döyüş.', position: { x: 50, y: 35 }, cost: 580 },
      { id: 'nizamiyya_madrasa', name: 'Nizamiyyə Mədrəsəsi', icon: Building2, unlocked: false, description: 'Vizir Nizamülmülkün qurduğu böyük təhsil sistemi. Bağdad, Nişapur və digər şəhərlərdə açılan məşhur mədrəsələr və təhsil islahatları.', position: { x: 80, y: 45 }, cost: 580 },
      { id: 'first_crusade', name: 'I Xaçlı Yürüşü', icon: Cross, unlocked: false, description: '1095-1099-cu illərdə Avropalıların Qüdsü ələ keçirmək üçün təşkil etdiyi ilk böyük hərbi yürüş. Müsəlman dünyasında ciddi dəyişikliklərə səbəb oldu.', position: { x: 35, y: 65 }, cost: 580 },
      { id: 'jerusalem_conquest', name: 'Qüdsün Ələ Keçirilməsi', icon: Flame, unlocked: false, description: 'Səlibçilərin 1099-cu ildə Qüdsü ələ keçirməsi və burada Qüds Krallığının qurulması. Müsəlmanlar üçün böyük faciə və dirəniş ruhunun doğması.', position: { x: 70, y: 75 }, cost: 580 }
    ]
  },
  {
    id: 'middle-east-5',
    title: 'Orta Çağ Şərq - 5',
    bgColor: 'from-yellow-600 via-amber-500 to-orange-600',
    textColor: 'text-yellow-100',
    features: [
      { id: 'jerusalem_retaken', name: 'Qüdsün Geri Alınması', icon: RotateCcw, unlocked: false, description: 'Salahəddin Əyyubinin 1187-ci ildə Qüdsü səlibçilərdən geri alması. Müsəlmanların böyük zəfəri və Qüdsün yenidən İslam nəzarətinə keçməsi.', position: { x: 20, y: 25 }, cost: 600 },
      { id: 'third_crusade', name: 'Üçüncü Xaçlı Səfəri', icon: Cross, unlocked: false, description: 'İngiltərə, Fransa və Almaniya krallarının Qüdsü yenidən almaq üçün təşkil etdiyi böyük səfər. Salahəddinlə döyüş və uzun mühasirə dövrü.', position: { x: 50, y: 35 }, cost: 600 },
      { id: 'baghdad_invasion', name: 'Bağdadın İstilası', icon: Swords, unlocked: false, description: '1258-ci ildə Monqolların Bağdadı işğal etməsi və Abbasid Xəlifəliyinin sonu. İslam dünyasında böyük dağıntı və dəyişikliklərin başlanğıcı.', position: { x: 80, y: 45 }, cost: 600 },
      { id: 'ottoman_rise', name: 'Osmanlının Yüksəlişi', icon: Star, unlocked: false, description: 'Anadoluda Osmanlı Türklərinin güclənməsi və İslam dünyasında yeni güc mərkəzinin formalaşması. Avropaya doğru genişlənmənin başlanğıcı.', position: { x: 35, y: 65 }, cost: 600 },
      { id: 'constantinople_conquest', name: 'Konstantinopolun Fəthi', icon: Flag, unlocked: false, description: 'Sultan II Mehmed tərəfindən 1453-cü ildə Konstantinopolun fəth edilməsi. Bizans İmperatorluğunun sonu və Osmanlı İmperatorluğunun zirvəsi.', position: { x: 70, y: 75 }, cost: 600 }
    ]
  }
];

// Orta Çağ Qərb Bölümləri - Orta Çağ Şərq ilə eyni struktur, amma göy rəng sistemi
const MIDDLE_AGE_WEST_SECTIONS = [
  {
    id: 'middle-west-1',
    title: 'Orta Çağ Qərb - 1',
    bgColor: 'from-blue-600 via-sky-500 to-blue-600',
    textColor: 'text-blue-100',
    features: [
      { id: 'christianity_official', name: 'Xristianlıq', icon: Cross, unlocked: false, description: 'İmperator I Theodosius tərəfindən 380-ci ildə Xristianlığın Roma İmperatorluğunun rəsmi dini elan edilməsi. Pagan inanclarının qadağan edilməsi.', position: { x: 20, y: 25 }, cost: 620 },
      { id: 'frankish_kingdom', name: 'Frank Krallığı', icon: Crown, unlocked: false, description: 'Frank qəbilələrinin Qallia ərazisində dövlət qurması və Klovis kralının hakimiyyəti. Xristianlığın qəbul edilməsi və Avropa siyasəti.', position: { x: 50, y: 35 }, cost: 620 },
      { id: 'arthur_legend', name: 'Artur Əfsanəsi', icon: Book, unlocked: false, description: 'Kral Artur və Dairəvi Masa cəngavərləri haqqında əfsanələrin yaranması. Orta çağ ədəbiyyatının mühüm hissəsi və cəngavər idealları.', position: { x: 80, y: 45 }, cost: 620 },
      { id: 'roman_law', name: 'Roma Hüququ', icon: Scale, unlocked: false, description: 'İmperator Justinianın Corpus Juris Civilis əsərinin tərtib edilməsi. Müasir hüquq sistemlərinin əsası olan Roma hüquq ənənələri.', position: { x: 35, y: 65 }, cost: 620 },
      { id: 'britain_conquest', name: 'Britaniya Fəthi', icon: Swords, unlocked: false, description: 'Anglosaks qəbilələrinin Britaniya adasını fəth etməsi və yerli Kelt əhalisinin məğlubu. Yeni dövlətlərin qurulması və mədəni dəyişikliklər.', position: { x: 70, y: 75 }, cost: 620 }
    ]
  },
  {
    id: 'middle-west-2',
    title: 'Orta Çağ Qərb - 2',
    bgColor: 'from-blue-600 via-sky-500 to-blue-600',
    textColor: 'text-blue-100',
    features: [
      { id: 'carolingian_dynasty', name: 'Karoling Sülaləsi', icon: Crown, unlocked: false, description: 'Frank krallığında Karoling sülaləsinin hakimiyyətə gəlməsi və Avropa siyasətində yeni dövrün başlanması. Pippin və Karl Martel dövrü.', position: { x: 20, y: 25 }, cost: 640 },
      { id: 'charlemagne_great', name: 'Böyük Karl', icon: User, unlocked: false, description: 'Karoling imperatorunun Avropanı birləşdirmə siyasəti və böyük islahatlar dövrü. 800-cü ildə Papa tərəfindən imperator elan edilməsi.', position: { x: 50, y: 35 }, cost: 640 },
      { id: 'verdun_treaty', name: 'Verdun Müqaviləsi', icon: Handshake, unlocked: false, description: '843-cü ildə Karl imperatorluğunun üç oğul arasında bölünməsi. Müasir Avropa ölkələrinin əsaslarının qoyulması.', position: { x: 80, y: 45 }, cost: 640 },
      { id: 'viking_raids', name: 'Viking Hücumları', icon: Axe, unlocked: false, description: 'Skandinaviya dənizçilərinin Avropa sahillərində hücumları və yayılma dövrü. Dəniz ticarəti və kəşfiyyat səfərləri.', position: { x: 35, y: 65 }, cost: 640 },
      { id: 'classic_feudalism', name: 'Klassik Feodalizm', icon: Wheat, unlocked: false, description: 'Avropada feodal sisteminin klassik formaya çatması. Lord-vassal münasibətlərinin institutlaşması və kənd təsərrüfatı əsaslı iqtisadiyyat.', position: { x: 70, y: 75 }, cost: 640 }
    ]
  },
  {
    id: 'middle-west-3',
    title: 'Orta Çağ Qərb - 3',
    bgColor: 'from-blue-600 via-sky-500 to-blue-600',
    textColor: 'text-blue-100',
    features: [
      { id: 'otto_emperor', name: 'I Otto', icon: Crown, unlocked: false, description: 'I Ottonun 962-ci ildə imperator elan olunması və Müqəddəs Roma İmperatorluğunun yenidən canlandırılması. Alman torpaqlarında mərkəzi hakimiyyət.', position: { x: 20, y: 25 }, cost: 660 },
      { id: 'cluny_reforms', name: 'Kluny islahatları', icon: Building2, unlocked: false, description: 'Kluny monastırından başlayan kilsə islahatları və ruhani həyatın yenilənməsi. Dini təşkilatların təmizlənməsi və gücləndirilməsi.', position: { x: 50, y: 35 }, cost: 660 },
      { id: 'norman_invasion', name: 'Norman İstilası', icon: Swords, unlocked: false, description: '1066-cı ildə Vilhelm Fatehçinin İngiltərəni fəth etməsi və Hastings döyüşü. İngilis tarixində yeni dövrün başlanması.', position: { x: 80, y: 45 }, cost: 660 },
      { id: 'gregorian_reforms', name: 'Qreqorian islahatları', icon: Cross, unlocked: false, description: 'Papa VII Qriqorinin kilsə islahatları və dünyəvi hakimiyyətlə mübarizəsi. Investitura mübahisəsinin başlanması.', position: { x: 35, y: 65 }, cost: 660 },
      { id: 'three_field_system', name: 'Üç Sahə sistemi', icon: Wheat, unlocked: false, description: '11-ci əsrdə kənd təsərrüfatında üç sahə sisteminin yayılması və məhsuldarlığın artırılması. Əkinçiliyin inkişafı.', position: { x: 70, y: 75 }, cost: 660 }
    ]
  },
  {
    id: 'middle-west-4',
    title: 'Orta Çağ Qərb - 4',
    bgColor: 'from-blue-600 via-sky-500 to-blue-600',
    textColor: 'text-blue-100',
    features: [
      { id: 'first_crusade_west', name: '1.Xaçlı Səfəri', icon: Sword, unlocked: false, description: '1096-1099-cu illərdə Papa II Urbanın çağırışı ilə başlanan birinci xaçlı səfər. Qüdsün Xristianlar tərəfindən ələ keçirilməsi.', position: { x: 20, y: 25 }, cost: 680 },
      { id: 'universities', name: 'Universitetlər', icon: GraduationCap, unlocked: false, description: '11-12-ci əsrlərdə Avropada universitetlərin qurulması. Bolonya, Paris və Oxford kimi ali təhsil mərkəzlərinin yaranması.', position: { x: 50, y: 35 }, cost: 680 },
      { id: 'urban_revival', name: 'Şəhərlərin canlanması', icon: Building, unlocked: false, description: '11-12-ci əsrlərdə ticarətin inkişafı ilə şəhər həyatının yenidən canlanması. Burjuaziya sinfinin formalaşması.', position: { x: 80, y: 45 }, cost: 680 },
      { id: 'magna_carta_new', name: 'Magna Carta', icon: FileText, unlocked: false, description: '1215-ci ildə İngiltərədə kralın səlahiyyətlərinin məhdudlaşdırılması. Qanun qarşısında bərabərlik prinsiplərinin yaranması.', position: { x: 35, y: 65 }, cost: 680 },
      { id: 'religious_orders', name: 'Təriqətlərin yaranması', icon: Cross, unlocked: false, description: 'Dominikan və Fransiskan təriqətlərinin yaranması. Yeni dini hərəkatların inkişafı və kilsə təşkilatının güclənməsi.', position: { x: 70, y: 75 }, cost: 680 }
    ]
  },
  {
    id: 'middle-west-5',
    title: 'Orta Çağ Qərb - 5',
    bgColor: 'from-blue-600 via-sky-500 to-blue-600',
    textColor: 'text-blue-100',
    features: [
      { id: 'parliament', name: 'Parlament', icon: Building2, unlocked: false, description: '1265-ci ildə İngiltərədə parlamentin qurulması. Dəmokratiyanın ilk addımları və kralın səlahiyyətlərinin məhdudlaşdırılması.', position: { x: 20, y: 25 }, cost: 700 },
      { id: 'avignon_captivity', name: 'Avignon Əsirliyi', icon: Link, unlocked: false, description: '1309-1377-ci illərdə papanın Avignon şəhərində yaşamaq məcburiyyətində qalması. Kilsə avtoritesinin zəifləməsi.', position: { x: 50, y: 35 }, cost: 700 },
      { id: 'black_plague', name: 'Qara Vəba', icon: Skull, unlocked: false, description: '14-cü əsrdə Avropanı məhv edən dəhşətli vəba epidemiyası. Milyonlarla insanın ölümü və ictimai quruluşun dəyişməsi.', position: { x: 80, y: 45 }, cost: 700 },
      { id: 'printing_press', name: 'Çap maşınının icadı', icon: Book, unlocked: false, description: 'Qutenbergin hərəkətli hərflərlə çap sisteminin icadı. Kitabların kütləvi istehsalı və bilginin yayılması inqilabı.', position: { x: 35, y: 65 }, cost: 700 },
      { id: 'hundred_years_war_new', name: 'Yüzillik Müharibə', icon: Swords, unlocked: false, description: '1337-1453-cü illər arasında İngiltərə və Fransa arasında uzun sürən müharibə. Orta çağın sonunu gətirən böyük konflikt.', position: { x: 70, y: 75 }, cost: 700 }
    ]
  }
];

// Rönesans Bölümləri - Orta Çağ sistemi ilə eyni struktur, amma Florensiya qırmızısı rəng sistemi
const RENAISSANCE_SECTIONS = [
  {
    id: 'renaissance-1',
    title: 'Rönesans - 1',
    bgColor: 'from-red-600 via-rose-500 to-red-600',
    textColor: 'text-red-100',
    features: [
      { id: 'city_states', name: 'Şəhər Dövlətləri', icon: Flag, unlocked: false, description: 'İtalyan şəhər dövlətlərinin yüksəlişi və mustəqil hakimiyyətlərin formalaşması. Venedik, Florensiya, Milanın güclənməsi.', position: { x: 20, y: 25 }, cost: 720 },
      { id: 'humanism_philosophy', name: 'Humanizm', icon: Heart, unlocked: false, description: 'Petrarkanın humanizm fəlsəfəsi və insan onurunun kəşf edilməsi. İnsan mərkəzli dünya görüşünün yaranması.', position: { x: 50, y: 35 }, cost: 720 },
      { id: 'gutenberg_press', name: 'Qutenberg Çapı', icon: Book, unlocked: false, description: 'Qutenbergin ixtirası və kitabların kütləvi istehsalının başlanması. Bilginin yayılması və savadlılığın artması.', position: { x: 80, y: 45 }, cost: 720 },
      { id: 'medici_family', name: 'Mediçi Ailəsi', icon: Crown, unlocked: false, description: 'Florensiyada güclü Mediçi ailəsinin hakimiyyəti və sənət himayəçiliyi. Böyük Lorenzo dövrü və mədəni dirçəliş.', position: { x: 35, y: 65 }, cost: 720 },
      { id: 'platonic_academy', name: 'Platonik Akademiyası', icon: GraduationCap, unlocked: false, description: 'Florensiyada qurulmuş Platonik Akademiya və qədim yunan fəlsəfəsinin dirçəlişi. Yeni təhsil metodlarının yaranması.', position: { x: 70, y: 75 }, cost: 720 }
    ]
  },
  {
    id: 'renaissance-2',
    title: 'Rönesans - 2',
    bgColor: 'from-red-600 via-rose-500 to-red-600',
    textColor: 'text-red-100',
    features: [
      { id: 'oil_painting', name: 'Yağlı Boya', icon: Palette, unlocked: false, description: 'Van Eyk qardaşlarının yağlı boya texnikasının inkişafı. Rəng doyğunluğu və detalların mükəmməl ötürülməsi.', position: { x: 20, y: 25 }, cost: 740 },
      { id: 'fresco_art', name: 'Freska Sənəti', icon: Brush, unlocked: false, description: 'Massaccionun freska sənətindəki yeniliklər. Rəsm sənətində perspektiv və həqiqiçiliyın inkişafı.', position: { x: 50, y: 35 }, cost: 740 },
      { id: 'mona_lisa', name: 'Mona Lisa', icon: Eye, unlocked: false, description: 'Leonardo da Vincinin ən məşhur əsəri. Rönesans rəssamlığının və sfumato texnikasının zirvə nümunəsi.', position: { x: 80, y: 45 }, cost: 740 },
      { id: 'sistine_chapel', name: 'Sistina Kapelası', icon: Church, unlocked: false, description: 'Mikelangelonun Sistina Kapelasının tavan rəsmləri. Dini sənətin və monumental rəssamlığın zirvəsi.', position: { x: 35, y: 65 }, cost: 740 },
      { id: 'school_of_athens', name: 'Atina Məktəbi', icon: GraduationCap, unlocked: false, description: 'Rafaelin Atina Məktəbi freska əsəri. Qədim fəlsəfəçilərin təsviri və perspektiv sənətinin mükəmməlliyi.', position: { x: 70, y: 75 }, cost: 740 }
    ]
  },
  {
    id: 'renaissance-3',
    title: 'Rönesans - 3',
    bgColor: 'from-red-600 via-rose-500 to-red-600',
    textColor: 'text-red-100',
    features: [
      { id: 'florence_cathedral', name: 'Florensiya Katedralı', icon: Church, unlocked: false, description: 'Bruneleskinin Florensiya katedralı günbəzi (1436). Rönesans memarlığının ən böyük nailiyyəti və mühəndislik möcüzəsi.', position: { x: 20, y: 25 }, cost: 760 },
      { id: 'america_discovery', name: 'Amerikanın Kəşfi', icon: Compass, unlocked: false, description: 'Kolumbun 1492-ci ildə Amerika qitəsinin kəşfi. Yeni Dünya və böyük coğrafi kəşfiyyatların başlanğıcı.', position: { x: 50, y: 35 }, cost: 760 },
      { id: 'india_sea_route', name: 'Hindistana Dəniz Yolu', icon: Ship, unlocked: false, description: 'Vasko da Gamanın Hindistan dəniz yolunun kəşfi. Şərq ticarəti və böyük okean səfərlərinin yaranması.', position: { x: 80, y: 45 }, cost: 760 },
      { id: 'the_prince', name: 'Hökmdar', icon: Book, unlocked: false, description: 'Makiavellinin "Hökmdar" (Prens) əsəri. Siyasət elmi və müasir dövlət idarəçiliyi nəzəriyyəsinin təməlləri.', position: { x: 35, y: 65 }, cost: 760 },
      { id: 'ninety_five_theses', name: '95 Tezis', icon: Cross, unlocked: false, description: 'Martin Lüterin 95 tezisi (1517). Katolik kilsəsinə qarşı protestant islahatların başlanğıcı və dini reformalar.', position: { x: 70, y: 75 }, cost: 760 }
    ]
  },
  {
    id: 'renaissance-4',
    title: 'Rönesans - 4',
    bgColor: 'from-red-600 via-rose-500 to-red-600',
    textColor: 'text-red-100',
    features: [
      { id: 'heliocentric_theory', name: 'Heliosentrik Nəzəriyyəsi', icon: Globe, unlocked: false, description: 'Kopernikin heliosentrik nəzəriyyəsi (1543). Günəşin mərkəzdə olduğu sistem və astronomiyada əsl inqilab.', position: { x: 20, y: 25 }, cost: 780 },
      { id: 'anatomy_vesalius', name: 'Anatomiya', icon: User, unlocked: false, description: 'Andreas Vesaliusun "De Humani Corporis Fabrica" əsəri (1543). İnsan anatomiyasının dəqiq tədqiqi və tibb elmində yenilik.', position: { x: 50, y: 35 }, cost: 780 },
      { id: 'satirical_style', name: 'Satirik Üslub', icon: Book, unlocked: false, description: 'François Rabelaisin "Qarqantua və Pantaqruel" əsəri. Satirik ədəbiyyat və humanist düşüncənin inkişafı.', position: { x: 80, y: 45 }, cost: 780 },
      { id: 'architectural_innovation', name: 'Memarlıq Yeniliyi', icon: Building2, unlocked: false, description: 'Andrea Palladionun memarlıq üslubu və "Quattro Libri" əsəri. Klassik memarlığın yenidən canlandırılması və villa dizaynı.', position: { x: 35, y: 65 }, cost: 780 },
      { id: 'council_of_trent', name: 'Trent Konsili', icon: Cross, unlocked: false, description: 'Katolik kilsəsinin Trent Konsili (1545-1563). Protestant islahatlarına cavab və Katolik doktrinasının yenidən təsdiqi.', position: { x: 70, y: 75 }, cost: 780 }
    ]
  },
  {
    id: 'renaissance-5',
    title: 'Rönesans - 5',
    bgColor: 'from-red-600 via-rose-500 to-red-600',
    textColor: 'text-red-100',
    features: [
      { id: 'shakespeare_literature', name: 'Şekspir Ədəbiyyatı', icon: Book, unlocked: false, description: 'William Shakespeare-in Hamlet, Romeo və Jülieta, Kral Lear kimi əsərləri. İngilis ədəbiyyatının zirvə nöqtəsi.', position: { x: 20, y: 25 }, cost: 800 },
      { id: 'don_quixote', name: 'Don Kixot', icon: BookOpenCheck, unlocked: false, description: 'Servantesın "Don Kixot" əsəri (1605). Müasir romanın yaradıcısı və dünya ədəbiyyatında böyük təsir.', position: { x: 50, y: 35 }, cost: 800 },
      { id: 'galileo_telescope', name: 'Qaliley', icon: Telescope, unlocked: false, description: 'Galiley Galileinin teleskop müşahidələri və "Eppur si muove" ifadəsi. Elm və dinin münaqişəsi.', position: { x: 80, y: 45 }, cost: 800 },
      { id: 'venetian_hegemony', name: 'Venesiya Hegemonluğu', icon: Flag, unlocked: false, description: 'Venesiya respublikasının iqtisadi hegemonluğu və Aralıq dənizi ticarətində tam hökmranlığı.', position: { x: 35, y: 65 }, cost: 800 },
      { id: 'northern_renaissance', name: 'Şimal Rönesansı', icon: Snowflake, unlocked: false, description: 'Şimali Avropada (Hollandiya, Almaniya, İngiltərə) Rönesans hərəkatının yayılması və fərqli milli xüsusiyyətləri.', position: { x: 70, y: 75 }, cost: 800 }
    ]
  }
];

// Modern Çağ Bölümləri - Antik Roma strukturuna əsasən, 5 səhifə, hərkəndə 5 kart
const MODERN_AGE_SECTIONS = [
  {
    id: 'modern-1',
    title: 'Modern Çağ - 1',
    bgColor: 'from-slate-600 via-gray-500 to-zinc-600',
    textColor: 'text-slate-100',
    features: [
      { id: 'industrial_revolution', name: 'II Sənaye İnqilabı', icon: Cog, unlocked: false, description: 'XIX əsrin ikinci yarısında elektrik enerjisinin istifadəsi və kimyəvi sənayenin inkişafı. Polad istehsalının artması və mexanikləşmənin daha da inkişafı. Bu dövr müasir sənayenin əsaslarını qoydu.', position: { x: 20, y: 25 }, cost: 820 },
      { id: 'steam_engine', name: 'Telefonun İxtirası', icon: Phone, unlocked: false, description: 'Alexander Graham Bellin 1876-cı ildə telefonu ixtira etməsi rabitə tarixində böyük inqilab yaratdı. İlk dəfə səsli rabitə uzaq məsafələrdə mümkün oldu və bu icad modern rabitə texnologiyalarının təməlini qoydu.', position: { x: 50, y: 35 }, cost: 820 },
      { id: 'railways', name: 'Dəmir Yolları', icon: Train, unlocked: false, description: 'Buxarla işləyən qatar sistemlərinin kütləvi inkişafı XIX əsrdə nəqliyyat sahəsində böyük dəyişikliklər yaratdı. Şəhərlərarası ticarət və insanların səyahəti asanlaşdı, qitələr bir-birinə daha da yaxınlaşdı.', position: { x: 80, y: 45 }, cost: 820 },
      { id: 'cotton_gin', name: 'Kapital', icon: Book, unlocked: false, description: 'Karl Marksın 1867-ci ildə nəşr etdiyi "Kapital" əsəri kapitalist sistemin tənqidi təhlilini təqdim etdi. İşçi sinifinin istismarını və sosializm nəzəriyyəsini ətraflı şəkildə izah edən bu əsər dünya düşüncəsini dəyişdirdi.', position: { x: 35, y: 65 }, cost: 820 },
      { id: 'factory_system', name: 'Metro', icon: Train, unlocked: false, description: 'Londonun 1863-cü ildə açılan ilk yeraltı metro sistemi şəhər nəqliyyatında yenilik yaratdı. Bu sistem böyük şəhərlərdə tıxanın azalması və insanların tez hərəkətinin təmin edilməsi üçün model oldu.', position: { x: 70, y: 75 }, cost: 820 }
    ]
  },
  {
    id: 'modern-2',
    title: 'Modern Çağ - 2',
    bgColor: 'from-slate-600 via-gray-500 to-zinc-600',
    textColor: 'text-slate-100',
    features: [
      { id: 'enlightenment', name: 'Böyük Böhran (1929)', icon: TrendingDown, unlocked: false, description: '1929-cu ildə Wall Street borsasının çökməsi ilə başlayan dünya miqyasında iqtisadi böhran. Milyonlarla insan işsiz qaldı, banklар iflas etdi və dünya iqtisadiyyatı 10 il durğunluq yaşadı. Bu hadisə kapitalizmin problemlərini göstərdi.', position: { x: 20, y: 25 }, cost: 840 },
      { id: 'french_revolution', name: 'I Dünya Savaşı', icon: Swords, unlocked: false, description: '1914-1918-ci illər arasında baş verən ilk qlobal müharibə. Траншеа döyüşləri, qaz silahları və mexaniki texnikanın istifadəsi. 16 milyon insanın ölümü və Avropa xəritəsinin tamamilə dəyişməsi.', position: { x: 50, y: 35 }, cost: 840 },
      { id: 'napoleon_era', name: '1917 İnqilabı', icon: Flag, unlocked: false, description: 'Rusiyada Bolşeviklərin hakimiyyəti ələ keçirməsi və dünyanın ilk sosializм dövlətinin qurulması. Lenin rəhbərliyində proletariat inqilabı və şəxsi mülkiyyətin ləğvi. Bu hadisə dünya tarixini dəyişdirdi.', position: { x: 80, y: 45 }, cost: 840 },
      { id: 'american_independence', name: 'Süveyş Böhranı', icon: Flame, unlocked: false, description: '1956-cı ildə Misirin Süveyş kanalını millileşdirməsinə qarşı İsrail, İngiltərə və Fransanın hərbi müdaxiləsi. Bu hadisə koloniyal dövrün sonunu və ABŞ-ın dünyada yeni hegemon gücə çevrilməsini göstərdi.', position: { x: 35, y: 65 }, cost: 840 },
      { id: 'scientific_revolution', name: 'II Dünya Savaşı', icon: Swords, unlocked: false, description: '1939-1945-ci illər arasında 70 milyon insanın həyatını itirdiyi ən böyük müharibə. Hitler faşizminin məhv edilməsi, Holocaust və atom bombasının istifadəsi. Dünya xəritəsi və beynəlxalq sistem tamamilə dəyişdi.', position: { x: 70, y: 75 }, cost: 840 }
    ]
  },
  {
    id: 'modern-3',
    title: 'Modern Çağ - 3',
    bgColor: 'from-slate-600 via-gray-500 to-zinc-600',
    textColor: 'text-slate-100',
    features: [
      { id: 'electricity', name: 'Atom Bombası', icon: Atom, unlocked: false, description: 'Manhattan Layihəsi çərçivəsində ABŞ tərəfindən hazırlanan nüvə silahı və Yaponiyanın Hiroşima və Naqasaki şəhərlərinə atılan bombalar. Bu hadisə nüvə çağının başlanması və dünya siyasətində yeni balansın yaranması demək idi.', position: { x: 20, y: 25 }, cost: 860 },
      { id: 'telegraph', name: 'Birləşmiş Millətlər', icon: Globe, unlocked: false, description: '1945-ci ildə II Dünya Müharibəsindən sonra yaradılan beynəlxalq təşkilat. Dünya sülhünü qoruma, insan haqlarını təmin etmə və beynəlxalq əməkdaşlığı inkişaf etdirmə məqsədilə quruldu. 193 üzv ölkəsi var.', position: { x: 50, y: 35 }, cost: 860 },
      { id: 'photography', name: 'Nisbilik', icon: Brain, unlocked: false, description: 'Albert Eynşteynin 1905 və 1915-ci illərdə irəli sürdüyü elmi nəzəriyyə. Zaman və məkanın nisbi olması, E=mc² düsturu və kütlənin enerjiyə çevrilməsi. Bu nəzəriyyə fizika elmini tamamilə dəyişdirdi.', position: { x: 80, y: 45 }, cost: 860 },
      { id: 'medical_advances', name: 'ARPANET', icon: Wifi, unlocked: false, description: '1969-cu ildə ABŞ Müdafiə Nazirliyinin yaratdığı ilk kompüter şəbəkəsi və müasir internetin əcdadı. Bu sistem universitetlərin və araşdırma mərkəzlərinin kompüterlərini birləşdirərək informasiya çağının təməlini qoydu.', position: { x: 35, y: 65 }, cost: 860 },
      { id: 'urbanization', name: 'Apollo 11', icon: Rocket, unlocked: false, description: '1969-cu ildə Neil Armstrong və Buzz Aldrinin Aya enməsi və "İnsanlar üçün kiçik addım, bəşəriyyət üçün böyük sıçrayış" sözləri. Bu missiya kosmik yarışda ABŞ-ın qələbəsi və bəşər tarixinin ən böyük nailiyyətlərindən biri idi.', position: { x: 70, y: 75 }, cost: 860 }
    ]
  },
  {
    id: 'modern-4',
    title: 'Modern Çağ - 4',
    bgColor: 'from-slate-600 via-gray-500 to-zinc-600',
    textColor: 'text-slate-100',
    features: [
      { id: 'world_war_one', name: 'Silikon Vadisi', icon: DollarSign, unlocked: false, description: 'Kaliforniyada San Francisco körfəzi ətrafında texnologiya şirkətlərinin mərkəzləşməsi. Apple, Google, Facebook və Microsoft kimi dünya gigantlarının burada yaranması. Bu bölgə innovasiya və texnoloji tərəqqinin simvolu oldu.', position: { x: 20, y: 25 }, cost: 880 },
      { id: 'automobile', name: 'Sosial Media', icon: Monitor, unlocked: false, description: 'Facebook (2004), Twitter (2006) və Instagram (2010) kimi platformların yaranması ilə sosial rabitə tamamilə dəyişdi. İnsanlar dünya ilə real vaxtda əlaqə qura bildilər və rəqəmsal kimlik yaradıla bildi.', position: { x: 50, y: 35 }, cost: 880 },
      { id: 'aviation', name: 'iPhone', icon: Phone, unlocked: false, description: '2007-ci ildə Apple-ın iPhone təqdim etməsi texnologiya dünyasında inqilab yaratdı. Sənsörlu ekran, internet, kamera və tətbiqlərin bir arada olduğu bu cihaz mobil texnologiyaların gələcəyini təyin etdi.', position: { x: 80, y: 45 }, cost: 880 },
      { id: 'mass_media', name: 'Brexit', icon: Check, unlocked: false, description: '2016-cı ildə Böyük Britaniyanın Avropa Birliyindən çıxma qərarı və 2020-ci ildə rəsmi ayrılması. Bu hadisə Avropa inteqrasiyasında böyük dönüş nöqtəsi oldu və populist hərəkatların güclənməsini göstərdi.', position: { x: 35, y: 65 }, cost: 880 },
      { id: 'womens_rights', name: '2008 Böhranı', icon: TrendingDown, unlocked: false, description: 'ABŞ-dən başlayan və bütün dünyaya yayılan maliyyə böhranı. Banklarında çökməsi, ev bazarının çökməsi və milyonlarla insanın işsiz qalması. Bu böhran kapitalist sistemin zəif nöqtələrini bir daha göstərdi.', position: { x: 70, y: 75 }, cost: 880 }
    ]
  },
  {
    id: 'modern-5',
    title: 'Modern Çağ - 5',
    bgColor: 'from-slate-600 via-gray-500 to-zinc-600',
    textColor: 'text-slate-100',
    features: [
      { id: 'world_war_two', name: 'Ərəb Baharı', icon: Flame, unlocked: false, description: '2010-cu ildə Tunisdə başlayan və Misir, Libya, Suriya və digər Ərəb ölkələrinə yayılan demokratikləşmə hərəkatları. Sosial şəbəkələrin rolü və avtokratik rejimlərin sarsılması. Bəzi ölkələrdə müvəffəqiyyət, digərlərində isə vətəndaş müharibəsi.', position: { x: 20, y: 25 }, cost: 900 },
      { id: 'nuclear_age', name: 'Qlobal İstiləşmə', icon: Globe, unlocked: false, description: 'İnsan fəaliyyəti nəticəsində atmosferdə karbon qazının artması və planetin temperaturu artması. Buzlaqların əriməsi, səviyyənin yüksəlməsi və iqlim dəyişikliyi. Paris İqlim Sazişi və yaşıl enerji keçidi üçün qlobal səylər.', position: { x: 50, y: 35 }, cost: 900 },
      { id: 'united_nations', name: 'COVID-19', icon: Microscope, unlocked: false, description: '2019-cu ildə Çindən başlanan və bütün dünyaya yayılan koronavirus pandemiyası. Milyonlarla insanın həyatını itirməsi, qlobal karantin, iqtisadiyyatlarda durğunluq və vaksin inkişafında elmi sürət. Dünya tarixi bir daha dəyişdi.', position: { x: 80, y: 45 }, cost: 900 },
      { id: 'decolonization', name: 'Yeni Soyuq Savaş', icon: Snowflake, unlocked: false, description: 'ABŞ, Çin və Rusiya arasında 2010-cu illərdən başlayan geopolitik rəqabət və gərginlik. Ticarət müharibəsi, siber hücumlar, texnoloji rəqabət və beynəlxalq nüfuz uğrunda mübarizə. Dünya iki qütbə bölünür.', position: { x: 35, y: 65 }, cost: 900 },
      { id: 'space_race', name: 'Süni İntellekt', icon: Brain, unlocked: false, description: 'ChatGPT və digər AI modellerinin 2020-ci illərdə kütləvi yayılması və texnologiya həyatımıza tam girməsi. Maşın öyrənməsi, avtomatlaşdırma və gələcək iş bazarının köklü dəyişməsi. Süni intellekt çağının başlanması.', position: { x: 70, y: 75 }, cost: 900 }
    ]
  }
];

/*
  egypt: {
    name: 'Qədim Misir',
    color: 'from-yellow-600 via-amber-500 to-orange-600', // Sarı tonlar
    textColor: 'text-yellow-100',
    period: 'B.C. 3100 - 30',
    description: 'Nil çayı kənarında yaranan böyük sivilizasiya. Piramidlər, mumiyalama, hiroqlif yazısı və güçlü fironlar ilə tanınır. Mühəndislik və riyaziyyat sahəsində böyük nailiyyətlər əldə etmişdir.',
    sections: [
      {
        id: 'egypt-1',
        title: 'Antik Misir - 1',
        features: [
          { id: 'pyramids', name: 'Piramid Tikintisi', icon: Mountain, description: 'Böyük piramidlərin tikilməsi və mühəndislik bilikləri', position: { x: 20, y: 25 }, cost: 300 },
          { id: 'hieroglyphs', name: 'Hiroqlif Yazısı', icon: BookOpen, description: 'Qədim Misir yazı sisteminin inkişafı', position: { x: 50, y: 35 }, cost: 300 },
          { id: 'nile_management', name: 'Nil Çayı İdarəetməsi', icon: Zap, description: 'Su kanalları və suvarma sistemləri', position: { x: 80, y: 45 }, cost: 300 },
          { id: 'mummification', name: 'Mumiyalama Sənəti', icon: Heart, description: 'Ölülərin qorunması və dini rituallar', position: { x: 35, y: 65 }, cost: 300 },
          { id: 'pharaoh_rule', name: 'Fironun Hakimiyyəti', icon: Crown, description: 'İlahi hakimiyyət konsepti və dövlət idarəçiliyi', position: { x: 70, y: 75 }, cost: 300 }
        ]
      },
      {
        id: 'egypt-2',
        title: 'Antik Misir - 2', 
        features: [
          { id: 'temple_construction', name: 'Məbəd Tikintisi', icon: Home, description: 'Böyük məbədlərin tikintisi və memarlıq', position: { x: 20, y: 25 }, cost: 350 },
          { id: 'astronomy', name: 'Astronomiya', icon: Star, description: 'Ulduz xəritələri və təqvim sistemi', position: { x: 50, y: 35 }, cost: 350 },
          { id: 'medicine_ancient', name: 'Qədim Tibbet', icon: Heart, description: 'Cerrahiyyə və müalicə üsulları', position: { x: 80, y: 45 }, cost: 350 },
          { id: 'trade_routes', name: 'Ticarət Yolları', icon: Coins, description: 'Afrika və Asiya ilə ticarət əlaqələri', position: { x: 35, y: 65 }, cost: 350 },
          { id: 'arts_crafts', name: 'Sənət və Sənətkarlıq', icon: Palette, description: 'Qızıl işçiliyi və incə sənətlər', position: { x: 70, y: 75 }, cost: 350 }
        ]
      },
      {
        id: 'egypt-3',
        title: 'Antik Misir - 3',
        features: [
          { id: 'military_egypt', name: 'Misir Ordusu', icon: Sword, description: 'Döyüş arabası və hərbi təşkilat', position: { x: 20, y: 25 }, cost: 400 },
          { id: 'papyrus', name: 'Papirus İstehsalı', icon: BookOpen, description: 'Yazı materialının kütləvi istehsalı', position: { x: 50, y: 35 }, cost: 400 },
          { id: 'sphinx', name: 'Sfinks İnşaası', icon: Crown, description: 'Böyük heykəltəraşlıq əsərləri', position: { x: 80, y: 45 }, cost: 400 },
          { id: 'agriculture_nile', name: 'Nil Kənarında Kənd Təsərrüfatı', icon: Apple, description: 'Məhsuldar torpaqlardan istifadə', position: { x: 35, y: 65 }, cost: 400 },
          { id: 'dynasty', name: 'Sülalə Sistemi', icon: Users, description: 'Hakimiyyətin ötürülməsi və dövlət strukturu', position: { x: 70, y: 75 }, cost: 400 }
        ]
      },
      {
        id: 'egypt-4',
        title: 'Antik Misir - 4',
        features: [
          { id: 'alexandria', name: 'İsgəndəriyyə Şəhəri', icon: Home, description: 'Böyük limanın və şəhərin tikintisi', position: { x: 20, y: 25 }, cost: 450 },
          { id: 'library', name: 'İsgəndəriyyə Kitabxanası', icon: BookOpen, description: 'Dünyanın ən böyük bilik mərkəzi', position: { x: 50, y: 35 }, cost: 450 },
          { id: 'cleopatra', name: 'Kleopatra Dövrü', icon: Crown, description: 'Son firon və Roma ilə əlaqələr', position: { x: 80, y: 45 }, cost: 450 },
          { id: 'embalming', name: 'Mükəmməl Mumiyalama', icon: Heart, description: 'Ölüm sonrası həyat inancları', position: { x: 35, y: 65 }, cost: 450 },
          { id: 'mathematics', name: 'Misir Riyaziyyatı', icon: Star, description: 'Həndəsə və hesablama sistemləri', position: { x: 70, y: 75 }, cost: 450 }
        ]
      },
      {
        id: 'egypt-5',
        title: 'Antik Misir - 5',
        features: [
          { id: 'afterlife', name: 'Ölümdən Sonra Həyat', icon: Heart, description: 'Dini inanclar və mənəvi dünya görüşü', position: { x: 20, y: 25 }, cost: 500 },
          { id: 'golden_age', name: 'Qızıl Dövrü', icon: Crown, description: 'Misirin zirvə dönəmi və mədəni irsi', position: { x: 50, y: 35 }, cost: 500 },
          { id: 'legacy', name: 'Misir İrsi', icon: Star, description: 'Dünya sivilizasiyasına töhfələr', position: { x: 80, y: 45 }, cost: 500 },
          { id: 'decline', name: 'Tənəzzül Dövrü', icon: RefreshCw, description: 'Xarici işğal və daxili problemlər', position: { x: 35, y: 65 }, cost: 500 },
          { id: 'modern_influence', name: 'Müasir Təsir', icon: Sparkles, description: 'Günümüzə qədər uzanan mədəni təsir', position: { x: 70, y: 75 }, cost: 500 }
        ]
      }
    ]
  },
  rome: {
    name: 'Qədim Roma',
    color: 'from-red-600 via-rose-500 to-pink-600', // Qırmızı tonlar
    textColor: 'text-red-100',
    period: 'B.C. 753 - A.D. 476',
    description: 'Yeddi təpə üzərində qurulan şəhər imperiyası. Güçlü ordu, hüquq sistemi, mühəndislik bilikləri və böyük memarlıq əsərləri ilə məşhurdur. Antik dünyanın ən böyük dövləti olmuşdur.', 
    sections: [
      {
        id: 'rome-1',
        title: 'Antik Roma - 1',
        features: [
          { id: 'seven_hills', name: 'Yeddi Təpə', icon: Mountain, description: 'Roma şəhərinin təməlləri', position: { x: 20, y: 25 }, cost: 300 },
          { id: 'republic', name: 'Respublika', icon: Users, description: 'Roma respublikasının qurulması', position: { x: 50, y: 35 }, cost: 300 },
          { id: 'legions', name: 'Legionlar', icon: Sword, description: 'Professional ordu sistemi', position: { x: 80, y: 45 }, cost: 300 },
          { id: 'roads_system', name: 'Yol Sistemi', icon: Footprints, description: 'Bütün yollar Romaya aparır', position: { x: 35, y: 65 }, cost: 300 },
          { id: 'senate', name: 'Senat', icon: Crown, description: 'Dövlət idarəçiliyi və qanunvericilik', position: { x: 70, y: 75 }, cost: 300 }
        ]
      },
      {
        id: 'rome-2',
        title: 'Antik Roma - 2',
        features: [
          { id: 'aqueducts', name: 'Su Kanalları', icon: Zap, description: 'Şəhərə su gətirmə sistemləri', position: { x: 20, y: 25 }, cost: 350 },
          { id: 'colosseum', name: 'Kolizey', icon: Target, description: 'Gladiator döyüşləri və əyləncələr', position: { x: 50, y: 35 }, cost: 350 },
          { id: 'forum', name: 'Forum', icon: Users, description: 'İctimai həyatın mərkəzi', position: { x: 80, y: 45 }, cost: 350 },
          { id: 'caesar', name: 'Yuli Sezar', icon: Crown, description: 'Böyük komandan və diktator', position: { x: 35, y: 65 }, cost: 350 },
          { id: 'expansion', name: 'Ərazi Genişlənməsi', icon: Shield, description: 'Aralıq dənizi ətrafında hökmranlıq', position: { x: 70, y: 75 }, cost: 350 }
        ]
      },
      {
        id: 'rome-3',
        title: 'Antik Roma - 3',
        features: [
          { id: 'empire', name: 'İmperiya Dövrü', icon: Crown, description: 'Augustus və imperatorluq sistemi', position: { x: 20, y: 25 }, cost: 360 },
          { id: 'pax_romana', name: 'Pax Romana', icon: Heart, description: 'Roma sülhü və daxili sabitlik', position: { x: 50, y: 35 }, cost: 360 },
          { id: 'christianity', name: 'Xristianlıq', icon: Star, description: 'Yeni dinin yayılması', position: { x: 80, y: 45 }, cost: 360 },
          { id: 'architecture', name: 'Roma Memarlığı', icon: Home, description: 'Gümbəz və tağ texnologiyası', position: { x: 35, y: 65 }, cost: 360 },
          { id: 'law', name: 'Roma Hüququ', icon: BookOpen, description: 'Hüquq sisteminin əsasları', position: { x: 70, y: 75 }, cost: 360 }
        ]
      },
      {
        id: 'rome-4',
        title: 'Antik Roma - 4',
        features: [
          { id: 'constantine', name: 'Konstantin Imperatoru', icon: Crown, description: 'Xristianlığı rəsmiləşdirmə', position: { x: 20, y: 25 }, cost: 380 },
          { id: 'constantinople', name: 'Konstantinopol', icon: Home, description: 'Yeni paytaxtın qurulması', position: { x: 50, y: 35 }, cost: 380 },
          { id: 'split_empire', name: 'İmperatorluğun Bölünməsi', icon: Shield, description: 'Şərq və Qərb Roma', position: { x: 80, y: 45 }, cost: 380 },
          { id: 'barbarian_invasions', name: 'Barbar Hücumları', icon: Sword, description: 'Xarici təhdidlər və müdafiə', position: { x: 35, y: 65 }, cost: 380 },
          { id: 'culture_spread', name: 'Mədəniyyətin Yayılması', icon: Palette, description: 'Roma mədəniyyətinin təsiri', position: { x: 70, y: 75 }, cost: 380 }
        ]
      },
      {
        id: 'rome-5',
        title: 'Antik Roma - 5',
        features: [
          { id: 'fall_rome', name: 'Qərb Romanın Süqutu', icon: RefreshCw, description: '476-cı il və imperatorluğun sonu', position: { x: 20, y: 25 }, cost: 400 },
          { id: 'byzantine', name: 'Bizans İmperatorluğu', icon: Crown, description: 'Şərq Romanın davamı', position: { x: 50, y: 35 }, cost: 400 },
          { id: 'legacy_law', name: 'Hüquq İrsi', icon: BookOpen, description: 'Müasir hüquq sistemlərə təsir', position: { x: 80, y: 45 }, cost: 400 },
          { id: 'language_influence', name: 'Dil Təsiri', icon: MessageCircle, description: 'Latın dilinin yaşaması', position: { x: 35, y: 65 }, cost: 400 },
          { id: 'architectural_legacy', name: 'Memarlıq İrsi', icon: Home, description: 'Dünyaya yayılan Roma memarlığı', position: { x: 70, y: 75 }, cost: 400 }
        ]
      }
    ]
  },
  china: {
    name: 'Qədim Çin',
    color: 'from-purple-600 via-violet-500 to-indigo-600', // Bənövşəyi tonlar
    textColor: 'text-purple-100',
    period: 'B.C. 2070 - A.D. 1912',
    description: 'Uzun tarixə malik böyük şərq mədəniyyəti. Çin divarı, kağıdın ixtirası, filosofiya məktəbləri və güçlü imperatorluq sistemi ilə tanınır. Konfutsius və Lao Tzu kimi böyük filosoflar yetişdirmişdir.',
    sections: [
      {
        id: 'china-1', 
        title: 'Antik Çin - 1',
        features: [
          { id: 'yellow_river', name: 'Sarı Çay Sivilizasiyası', icon: Zap, description: 'Çin sivilizasiyasının başlanğıcı', position: { x: 20, y: 25 }, cost: 300 },
          { id: 'dynasties', name: 'Sülalə Sistemi', icon: Crown, description: 'İmperator hakimiyyəti və sülalələr', position: { x: 50, y: 35 }, cost: 300 },
          { id: 'writing_chinese', name: 'Çin Yazısı', icon: BookOpen, description: 'İdeoqrafik yazı sisteminin inkişafı', position: { x: 80, y: 45 }, cost: 300 },
          { id: 'confucius', name: 'Konfütsiuzm', icon: Heart, description: 'Konfütsiyusun fəlsəfəsi və əxlaq', position: { x: 35, y: 65 }, cost: 300 },
          { id: 'mandate_heaven', name: 'Səmanın Əmanəti', icon: Star, description: 'İlahi hakimiyyət konsepti', position: { x: 70, y: 75 }, cost: 300 }
        ]
      },
      {
        id: 'china-2',
        title: 'Antik Çin - 2',
        features: [
          { id: 'great_wall', name: 'Çin Seddi', icon: Shield, description: 'Böyük müdafiə divarının tikintisi', position: { x: 20, y: 25 }, cost: 350 },
          { id: 'silk_road', name: 'İpək Yolu', icon: Footprints, description: 'Şərq-Qərb ticarət marşrutu', position: { x: 50, y: 35 }, cost: 350 },
          { id: 'paper', name: 'Kağızın İcadı', icon: BookOpen, description: 'Yazı materialında inqilab', position: { x: 80, y: 45 }, cost: 350 },
          { id: 'gunpowder', name: 'Barıt', icon: Zap, description: 'Partlayıcı materiyal və silahlar', position: { x: 35, y: 65 }, cost: 350 },
          { id: 'compass', name: 'Pusla', icon: Target, description: 'Naviqasiya və dənizçilik', position: { x: 70, y: 75 }, cost: 350 }
        ]
      },
      {
        id: 'china-3',
        title: 'Antik Çin - 3',
        features: [
          { id: 'terracotta', name: 'Terrakota Ordusu', icon: Sword, description: 'İmperator Qin Şi Huanqın məqbərəsi', position: { x: 20, y: 25 }, cost: 400 },
          { id: 'bureaucracy', name: 'Bürokrasiya', icon: Users, description: 'Dövlət idarəçiliyi sistemi', position: { x: 50, y: 35 }, cost: 400 },
          { id: 'tea_culture', name: 'Çay Mədəniyyəti', icon: Heart, description: 'İçki və sosial ritual', position: { x: 80, y: 45 }, cost: 400 },
          { id: 'martial_arts', name: 'Döyüş Sənətləri', icon: Sword, description: 'Kung fu və fəlsəfi döyüş', position: { x: 35, y: 65 }, cost: 400 },
          { id: 'medicine_traditional', name: 'Ənənəvi Tibbet', icon: Heart, description: 'Akupunktur və bitki müalicəsi', position: { x: 70, y: 75 }, cost: 400 }
        ]
      },
      {
        id: 'china-4',
        title: 'Antik Çin - 4',
        features: [
          { id: 'porcelain', name: 'Çini', icon: Mountain, description: 'İncə keramika sənəti', position: { x: 20, y: 25 }, cost: 450 },
          { id: 'printing', name: 'Çap Texnologiyası', icon: BookOpen, description: 'Kitabların kütləvi istehsalı', position: { x: 50, y: 35 }, cost: 450 },
          { id: 'astronomy_chinese', name: 'Çin Astronomiyası', icon: Star, description: 'Təqvim və göy hadisələri', position: { x: 80, y: 45 }, cost: 450 },
          { id: 'gardens', name: 'Klassik Bağlar', icon: Apple, description: 'Peyzaj memarlığı və estetika', position: { x: 35, y: 65 }, cost: 450 },
          { id: 'philosophy', name: 'Çin Fəlsəfəsi', icon: BookOpen, description: 'Taoizm və digər məktəblər', position: { x: 70, y: 75 }, cost: 450 }
        ]
      },
      {
        id: 'china-5',
        title: 'Antik Çin - 5',
        features: [
          { id: 'unity', name: 'Çinin Birləşməsi', icon: Crown, description: 'Mərkəzləşmiş imperatorluq', position: { x: 20, y: 25 }, cost: 500 },
          { id: 'trade_influence', name: 'Ticarət Təsiri', icon: Coins, description: 'Asiya və dünyada iqtisadi güc', position: { x: 50, y: 35 }, cost: 500 },
          { id: 'cultural_export', name: 'Mədəni İxrac', icon: Palette, description: 'Qonşu ölkələrə təsir', position: { x: 80, y: 45 }, cost: 500 },
          { id: 'inventions', name: 'İcadlar Dövrü', icon: Wrench, description: 'Texnoloji yeniliklər və kəşflər', position: { x: 35, y: 65 }, cost: 500 },
          { id: 'eternal_empire', name: 'Əbədi İmperatorluq', icon: Star, description: 'Çin mədəniyyətinin daimi təsiri', position: { x: 70, y: 75 }, cost: 500 }
        ]
      }
    ]
  }
*/

export default function City() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  // unlockedFeatures state silindi - sadəcə database məlumatı istifadə edilir
  const [scrollPosition, setScrollPosition] = useState(0);
  const [footprintTrails, setFootprintTrails] = useState<Array<{id: string, from: {x: number, y: number}, to: {x: number, y: number}}>>([]);
  
  // footprintTrails sistemi tamamilə sıfırlandı - böyük gri dairələr silinəcək
  const containerRef = useRef<HTMLDivElement>(null);
  const { user, setUser, updateUserData, setSelectedTab } = useAppContext();
  const [selectedFeature, setSelectedFeature] = useState<any>(null);
  const [selectedSection, setSelectedSection] = useState<string>('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const [unlockedSections, setUnlockedSections] = useState(['primitive-1', 'primitive-2', 'primitive-3', 'primitive-4', 'primitive-5']);
  
  // User unlocked features and XP rewards
  const [userUnlockedFeatures, setUserUnlockedFeatures] = useState<Array<{id: number, featureId: string, xpReward: number, unlockedAt: string}>>([]);

  // Normalize helper to keep feature IDs consistent
  const normalizeFeatureId = (id: string): string => (id || '').toString().trim().toLowerCase();
  const normalizeFeaturesList = (list: Array<any>) =>
    (list || []).map(f => ({ ...f, featureId: normalizeFeatureId(f.featureId) }));
  
  // DUPLICATE CLICK PROTECTION
  const [isUnlocking, setIsUnlocking] = useState(false);
  
  // Antik Çağ sistemi hazırda deaktiv
  
  // WebSocket bağlantısı - Focus-City real-time sync
  const { lastMessage } = useWebSocket();
  
  // UnlockedSections dinamik yenilənməsi
  useEffect(() => {
    if (userUnlockedFeatures && user) {
      setUnlockedSections(getUnlockedSections());
    }
  }, [userUnlockedFeatures, user?.xp]);

  // Loading animation state
  const [isLoading, setIsLoading] = useState(true);
  const [currentEra, setCurrentEra] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  
  // Oyun menyusu state-ləri - Loading bitdikdən sonra menyunu göstər
  const [showGameMenu, setShowGameMenu] = useState(true); // VARSAYILAN TRUE - ağ ekran problemini həll edir
  const [selectedAge, setSelectedAge] = useState<string | null>(null);
  const [showAncientCivilizations, setShowAncientCivilizations] = useState(false);
  const [showMiddleCivilizations, setShowMiddleCivilizations] = useState(false);
  
  // Modern Çağ modal state - hook qaydalarına uyğun
  const [showModernModal, setShowModernModal] = useState(false);
  
  // Middle Age unlock control function
  const isMiddleEastUnlocked = () => {
    const requiredXp = 30635; // İlkel Çağ (3635) + Antik Mısır (6500) + Antik Roma (9000) + Antik Çin (11500) = 30635 XP
    const currentTotalXp = getTotalUserXp();
    console.log(`🏰 Middle East unlock check: ${currentTotalXp}/${requiredXp} XP`);
    return currentTotalXp >= requiredXp;
  };

  // Orta Çağ Şərq üçün real XP hesablaması
  const getCurrentMiddleEastXp = () => {
    const middleEastFeatures = MIDDLE_AGE_EAST_SECTIONS.flatMap(s => s.features.map(f => f.id));
    const unlockedMiddleEastFeatures = userUnlockedFeatures.filter(uf => 
      middleEastFeatures.includes(uf.featureId)
    );
    
    const totalMiddleEastXp = unlockedMiddleEastFeatures.reduce((sum, uf) => sum + (uf.xpReward || 0), 0);
    return totalMiddleEastXp;
  };

  // Orta Çağ Qərb üçün real XP hesablaması
  const getCurrentMiddleWestXp = () => {
    const middleWestFeatures = MIDDLE_AGE_WEST_SECTIONS.flatMap(s => s.features.map(f => f.id));
    const unlockedMiddleWestFeatures = userUnlockedFeatures.filter(uf => 
      middleWestFeatures.includes(uf.featureId)
    );
    
    const totalMiddleWestXp = unlockedMiddleWestFeatures.reduce((sum, uf) => sum + (uf.xpReward || 0), 0);
    return totalMiddleWestXp;
  };
  
  // Middle Age West unlock control
  const isMiddleWestUnlocked = () => {
    const requiredXp = 44635; // Total XP needed including Middle East completion
    const currentTotalXp = getTotalUserXp();
    console.log(`⚔️ Middle West unlock check: ${currentTotalXp}/${requiredXp} XP`);
    return currentTotalXp >= requiredXp;
  };
  
  // Human civilization evolution stages - small simple emojis
  const EVOLUTION_STAGES = [
    { icon: '🔥', color: 'from-amber-900 to-orange-800' }, // İlkel Çağ - Ateş
    { icon: '🏰', color: 'from-green-700 to-emerald-600' }, // Orta Çağ - Qala
    { icon: '🏭', color: 'from-blue-700 to-indigo-600' }, // Müasir Çağ - Fabrik
    { icon: '🚀', color: 'from-purple-700 to-violet-600' } // Galaktik Çağ - Raket
  ];
  
  // Sıralı açılma için feature sıralaması - MAP_SECTIONS-dan real ID-lər istifadə edilir (25 primitive + 25 Antik Mısır kart)
  const FEATURE_ORDER = [
    'gathering', 'cave', 'fire', 'primitive_tools', 'hunting', // İlkel Çağ - 1 (5 kart)
    'stone_tools', 'gatherer_groups', 'primitive_clothing', 'language', 'fire_making', // İlkel Çağ - 2 (5 kart) 
    'tribal_structure', 'primitive_art', 'hunting_traps', 'shelters', 'primitive_music', // İlkel Çağ - 3 (5 kart)
    'primitive_trade', 'division_of_labor', 'domestication', 'flint_weapons', 'property', // İlkel Çağ - 4 (5 kart)
    'adaptation', 'primitive_crafts', 'legends_birth', 'coordinated_hunting', 'leadership', // İlkel Çağ - 5 (5 kart)
    // Antik Mısır kartları
    'nile_farming', 'irrigation_systems', 'hieroglyphs', 'pyramids', 'pharaoh', // Antik Mısır - 1 (5 kart)
    'gods_system', 'temple_construction', 'egyptian_law', 'egyptian_art', 'trade_ships', // Antik Mısır - 2 (5 kart)
    'goldwork', 'medical_plants', 'regular_army', 'war_chariots', 'kadesh_treaty', // Antik Mısır - 3 (5 kart)
    'markets', 'ship_trade', 'caravans', 'currency', 'nile_transport', // Antik Mısır - 4 (5 kart)
    'temples', 'gods', 'afterlife', 'priesthood', 'book_dead', // Antik Mısır - 5 (5 kart)
    // Antik Roma kartları
    'seven_hills', 'republic', 'legions', 'roads_system', 'senate', // Antik Roma - 1 (5 kart)
    'aqueducts', 'colosseum', 'forum', 'caesar', 'expansion', // Antik Roma - 2 (5 kart)
    'empire', 'pax_romana', 'christianity', 'architecture', 'law', // Antik Roma - 3 (5 kart)
    'constantine', 'constantinople', 'split_empire', 'barbarian_invasions', 'culture_spread', // Antik Roma - 4 (5 kart)
    'fall_rome', 'byzantine', 'legacy_law', 'language_influence', 'architectural_legacy', // Antik Roma - 5 (5 kart)
    // Antik Çin kartları
    'xia_dynasty', 'dynasties', 'writing_chinese', 'spring_autumn', 'confucian_ethics', // Antik Çin - 1 (5 kart)
    'daoism', 'war_art', 'china_unification', 'great_wall_construction', 'unified_writing', // Antik Çin - 2 (5 kart)
    'terracotta', 'bureaucracy', 'silk_road', 'martial_arts', 'medicine_traditional', // Antik Çin - 3 (5 kart)
    'porcelain', 'rebellion_yellow', 'red_cliff', 'buddhist_temples', 'reunification', // Antik Çin - 4 (5 kart)
    'iron_production', 'sixteen_kingdoms', 'north_south_dynasties', 'tea_culture', 'shan_shui_literature', // Antik Çin - 5 (5 kart)
    // Orta Çağ Şərq kartları
    'empire_weakness', 'islam_religion_rise', 'caliphate_system', 'rashidun_caliphate', 'islamic_conquests', // Orta Çağ Şərq - 1 (5 kart)
    'umayyad_caliphate', 'spain_conquest', 'house_wisdom', 'abbasid_caliphate', 'baghdad_founding', // Orta Çağ Şərq - 2 (5 kart)
    'translation_movement', 'agricultural_revolution', 'andalusia', 'fatimid_rule', 'trade_routes', // Orta Çağ Şərq - 3 (5 kart)
    'seljuk_rise', 'manzikert_battle', 'nizamiyya_madrasa', 'first_crusade', 'jerusalem_conquest', // Orta Çağ Şərq - 4 (5 kart)
    'jerusalem_retaken', 'third_crusade', 'baghdad_invasion', 'ottoman_rise', 'constantinople_conquest', // Orta Çağ Şərq - 5 (5 kart)
    // Orta Çağ Qərb kartları
    'christianity_official', 'frankish_kingdom', 'arthur_legend', 'roman_law', 'britain_conquest', // Orta Çağ Qərb - 1 (5 kart)
    'carolingian_dynasty', 'charlemagne_great', 'verdun_treaty', 'viking_raids', 'classic_feudalism', // Orta Çağ Qərb - 2 (5 kart)
    'otto_emperor', 'cluny_reforms', 'norman_invasion', 'gregorian_reforms', 'three_field_system', // Orta Çağ Qərb - 3 (5 kart)
    'first_crusade_west', 'universities', 'urban_revival', 'magna_carta_new', 'religious_orders', // Orta Çağ Qərb - 4 (5 kart)
    'parliament', 'avignon_captivity', 'black_plague', 'printing_press', 'hundred_years_war_new', // Orta Çağ Qərb - 5 (5 kart)
    // Rönesans kartları
    'city_states', 'humanism_philosophy', 'gutenberg_press', 'medici_family', 'platonic_academy', // Rönesans - 1 (5 kart)
    'oil_painting', 'fresco_art', 'mona_lisa', 'sistine_chapel', 'school_of_athens', // Rönesans - 2 (5 kart)
    'florence_cathedral', 'america_discovery', 'india_sea_route', 'the_prince', 'ninety_five_theses', // Rönesans - 3 (5 kart)
    'heliocentric_theory', 'anatomy_vesalius', 'satirical_style', 'architectural_innovation', 'council_of_trent', // Rönesans - 4 (5 kart)
    'shakespeare_literature', 'don_quixote', 'galileo_telescope', 'venetian_hegemony', 'northern_renaissance', // Rönesans - 5 (5 kart)
    // Modern Çağ kartları
    'industrial_revolution', 'steam_engine', 'railways', 'cotton_gin', 'factory_system', // Modern Çağ - 1 (5 kart)
    'enlightenment', 'french_revolution', 'napoleon_era', 'american_independence', 'scientific_revolution', // Modern Çağ - 2 (5 kart)
    'electricity', 'telegraph', 'photography', 'medical_advances', 'urbanization', // Modern Çağ - 3 (5 kart)
    'world_war_one', 'automobile', 'aviation', 'mass_media', 'womens_rights', // Modern Çağ - 4 (5 kart)
    'world_war_two', 'nuclear_age', 'united_nations', 'decolonization', 'space_race', // Modern Çağ - 5 (5 kart)
    // Galaktik Çağ kartları  
    'space_station', 'warp_drive', 'quantum_computer', 'artificial_gravity', 'fusion_reactor' // Galaktik - 1 (5 kart)
  ];
  
  // İlkel çağ xəritə oyunu logu
  useEffect(() => {
    console.log('🗺️ PROGRESSIVE MAP GAME - Xəritə proqresiya oyunu');
    console.log('📍 Current location: /city');
    console.log('⚡ Map progression game mounted successfully');
  }, []);

  // İlkel Çağ tamamlanma kontrolü - MAP_SECTIONS-dan real kartları dinamik alaraq
  const getPrimitiveAgeFeatureIds = (): string[] => {
    const primitiveFeatures: string[] = [];
    
    // MAP_SECTIONS-dan primitive- ilə başlayan section-ların bütün kartlarını topla
    MAP_SECTIONS.forEach(section => {
      if (section.id.startsWith('primitive-')) {
        section.features.forEach(feature => {
          primitiveFeatures.push(feature.id);
        });
      }
    });
    
    return primitiveFeatures;
  };

  // Antik Mısır featurelarının ID-lərini al
  const getAncientEgyptFeatureIds = () => {
    return ANCIENT_EGYPT_SECTIONS.flatMap(section => section.features.map(f => f.id));
  };

  // Antik Roma featurelarının ID-lərini al
  const getAncientRomeFeatureIds = () => {
    return ANCIENT_ROME_SECTIONS.flatMap(section => section.features.map(f => f.id));
  };

  // Antik Çin featurelarının ID-lərini al
  const getAncientChinaFeatureIds = () => {
    return ANCIENT_CHINA_SECTIONS.flatMap(section => section.features.map(f => f.id));
  };

  // Orta Çağ Şərq featurelarının ID-lərini al
  const getMiddleEastFeatureIds = () => {
    return MIDDLE_AGE_EAST_SECTIONS.flatMap(section => section.features.map(f => f.id));
  };

  // Orta Çağ Qərb featurelarının ID-lərini al
  const getMiddleWestFeatureIds = () => {
    return MIDDLE_AGE_WEST_SECTIONS.flatMap(section => section.features.map(f => f.id));
  };

  // Rönesans featurelarının ID-lərini al
  const getRenaissanceFeatureIds = () => {  
    return RENAISSANCE_SECTIONS.flatMap(section => section.features.map(f => f.id));
  };

  // Modern Çağ featurelarının ID-lərini al
  const getModernAgeFeatureIds = () => {
    return MODERN_AGE_SECTIONS.flatMap(section => section.features.map(f => f.id));
  }

  // Galaktik Çağ feature ID'lərini al
  const getGalacticAgeFeatureIds = () => {
    return GALACTIC_AGE_SECTIONS.flatMap(section => section.features.map(f => f.id));
  };

  // İlkel Çağ tamamlanma kontrolü - XP reward database əsasında
  const isPrimitiveAgeCompleted = () => {
    const primitiveFeatures: string[] = getPrimitiveAgeFeatureIds();
    const unlockedCount = userUnlockedFeatures.length;
    const allPrimitiveUnlocked = primitiveFeatures.every(featureId => 
      getXpRewardForFeature(featureId) !== null
    );
    
    console.log('🏛️ İLKEL ÇAĞ TAMAMLANMA CHECK:', {
      primitiveFeatures: primitiveFeatures.length,
      primitiveFeaturesList: primitiveFeatures,
      actualUnlockedPrimitive: userUnlockedFeatures.filter(uf => primitiveFeatures.includes(uf.featureId)).length,
      allPrimitiveUnlocked,
      currentXP: user?.xp || 0,
      hasMinimumCards: userUnlockedFeatures.filter(uf => primitiveFeatures.includes(uf.featureId)).length >= 25,
      isCompleted: allPrimitiveUnlocked && (user?.xp || 0) >= 3635  // Gerçek şərt
    });
    
    return allPrimitiveUnlocked && (user?.xp || 0) >= 3635; // 25 kart + 3635 XP şərti
  };

  // Antik Mısır tamamlanma kontrolü
  const isEgyptCompleted = () => {
    const egyptFeatures = ANCIENT_EGYPT_SECTIONS.flatMap(section => section.features.map(f => f.id));
    const allEgyptUnlocked = egyptFeatures.every(featureId => 
      getXpRewardForFeature(featureId) !== null
    );
    
    console.log('🏺 ANTİK MISIR TAMAMLANMA CHECK:', {
      egyptFeatures: egyptFeatures.length,
      allEgyptUnlocked,
      currentXP: user?.xp || 0,
      isCompleted: allEgyptUnlocked && (user?.xp || 0) >= 10135  // 25 Antik Mısır kartı + 10135 XP
    });
    
    return allEgyptUnlocked && (user?.xp || 0) >= 10135;
  };

  // Antik Roma tamamlanma kontrolü
  const isRomeCompleted = () => {
    const romeFeatures = ANCIENT_ROME_SECTIONS.flatMap(section => section.features.map(f => f.id));
    const allRomeUnlocked = romeFeatures.every(featureId => 
      getXpRewardForFeature(featureId) !== null
    );
    
    console.log('🏛️ ANTİK ROMA TAMAMLANMA CHECK:', {
      romeFeatures: romeFeatures.length,
      allRomeUnlocked,
      currentXP: user?.xp || 0,
      isCompleted: allRomeUnlocked && (user?.xp || 0) >= 19135  // 50 + 25 Roma kartı + 19135 XP
    });
    
    return allRomeUnlocked && (user?.xp || 0) >= 19135;
  };

  // Antik Çin tamamlanması yoxlanışı
  const isChinaCompleted = () => {
    if (!userUnlockedFeatures || !user) return false;
    
    const chinaFeatures = userUnlockedFeatures.filter(feature => 
      feature.featureId && 
      (feature.featureId.startsWith('xia_dynasty') || 
       feature.featureId.startsWith('dynasties') || 
       feature.featureId.startsWith('writing_chinese') || 
       feature.featureId.startsWith('spring_autumn') || 
       feature.featureId.startsWith('confucian_ethics') ||
       feature.featureId.startsWith('daoism') || 
       feature.featureId.startsWith('war_art') || 
       feature.featureId.startsWith('china_unification') || 
       feature.featureId.startsWith('great_wall_construction') || 
       feature.featureId.startsWith('unified_writing') ||
       feature.featureId.startsWith('terracotta') || 
       feature.featureId.startsWith('bureaucracy') || 
       feature.featureId.startsWith('silk_road') || 
       feature.featureId.startsWith('martial_arts') || 
       feature.featureId.startsWith('medicine_traditional') ||
       feature.featureId.startsWith('porcelain') || 
       feature.featureId.startsWith('rebellion_yellow') || 
       feature.featureId.startsWith('red_cliff') || 
       feature.featureId.startsWith('buddhist_temples') || 
       feature.featureId.startsWith('reunification') ||
       feature.featureId.startsWith('iron_production') || 
       feature.featureId.startsWith('sixteen_kingdoms') || 
       feature.featureId.startsWith('north_south_dynasties') || 
       feature.featureId.startsWith('tea_culture') || 
       feature.featureId.startsWith('shan_shui_literature'))
    );
    
    const allChinaUnlocked = chinaFeatures.length >= 25; // 25 Çin kartı
    
    console.log('🏮 ANTİK ÇİN TAMAMLANMA CHECK:', {
      chinaFeatures: chinaFeatures.length,
      allChinaUnlocked,
      currentXP: user?.xp || 0,
      isCompleted: allChinaUnlocked && (user?.xp || 0) >= 30635  // Bütün çağlar + 30635 XP
    });
    
    return allChinaUnlocked && (user?.xp || 0) >= 30635;
  };

  // Orta Çağ açılma şərtini yoxla (İlkel + Mısır + Roma + Çin + Orta Çağ Şərq)
  const isMiddleAgeUnlocked = () => {
    const currentXP = user?.xp || 0;
    // Bütün antik çağlar + 30635 XP şərti
    return isPrimitiveAgeCompleted() && isEgyptCompleted() && isRomeCompleted() && isChinaCompleted() && currentXP >= 30635;
  };

  // Orta Çağ Şərq tamamlanma kontrolü
  const isMiddleEastCompleted = () => {
    const middleEastFeatures = MIDDLE_AGE_EAST_SECTIONS.flatMap(section => section.features.map(f => f.id));
    const allMiddleEastUnlocked = middleEastFeatures.every(featureId => 
      getXpRewardForFeature(featureId) !== null
    );
    
    console.log('🏰 ORTA ÇAĞ ŞƏRQ TAMAMLANMA CHECK:', {
      middleEastFeatures: middleEastFeatures.length,
      allMiddleEastUnlocked,
      currentXP: user?.xp || 0,
      isCompleted: allMiddleEastUnlocked && (user?.xp || 0) >= 44635  // 125 kart + 44635 XP
    });
    
    return allMiddleEastUnlocked && (user?.xp || 0) >= 44635;
  };

  // Orta Çağ Qərb tamamlanma kontrolü
  const isMiddleWestCompleted = () => {
    const middleWestFeatures = MIDDLE_AGE_WEST_SECTIONS.flatMap(section => section.features.map(f => f.id));
    const allMiddleWestUnlocked = middleWestFeatures.every(featureId => 
      getXpRewardForFeature(featureId) !== null
    );
    
    console.log('⚔️ ORTA ÇAĞ QƏRB TAMAMLANMA CHECK:', {
      middleWestFeatures: middleWestFeatures.length,
      allMiddleWestUnlocked,
      currentXP: user?.xp || 0,
      isCompleted: allMiddleWestUnlocked && (user?.xp || 0) >= 61135  // 150 kart + 61135 XP (44635 Şərq + 16500 Qərb)
    });
    
    return allMiddleWestUnlocked && (user?.xp || 0) >= 61135; // 44635 (Orta Çağ Şərq tamamlanma) + 16500 (Orta Çağ Qərb) = 61135 XP
  };

  // Rönesans tamamlanma kontrolü
  const isRenaissanceCompleted = () => {
    const renaissanceFeatures = RENAISSANCE_SECTIONS.flatMap(section => section.features.map(f => f.id));
    const allRenaissanceUnlocked = renaissanceFeatures.every(featureId => 
      getXpRewardForFeature(featureId) !== null
    );
    
    console.log('🎨 RÖNESANS TAMAMLANMA CHECK:', {
      renaissanceFeatures: renaissanceFeatures.length,
      allRenaissanceUnlocked,
      currentXP: user?.xp || 0,
      isCompleted: allRenaissanceUnlocked && (user?.xp || 0) >= 75385  // 175 kart + 75385 XP
    });
    
    return allRenaissanceUnlocked && (user?.xp || 0) >= 75385;
  };

  // Modern Çağ tamamlanma kontrolü
  const isModernAgeCompleted = () => {
    const modernAgeFeatures = MODERN_AGE_SECTIONS.flatMap(section => section.features.map(f => f.id));
    const allModernAgeUnlocked = modernAgeFeatures.every(featureId => 
      getXpRewardForFeature(featureId) !== null
    );
    
    console.log('🏭 MODERN ÇAĞ TAMAMLANMA CHECK:', {
      modernAgeFeatures: modernAgeFeatures.length,
      allModernAgeUnlocked,
      currentXP: user?.xp || 0,
      isCompleted: allModernAgeUnlocked && (user?.xp || 0) >= 93135  // 200 kart + 93135 XP
    });
    
    return allModernAgeUnlocked && (user?.xp || 0) >= 93135;
  };



  // Səhifə kilit sistemi - Progressive unlock with all civilizations
  const getUnlockedSections = () => {
    const sections = ['primitive-1', 'primitive-2', 'primitive-3', 'primitive-4', 'primitive-5']; // İlkel çağın 5 səhifəsi
    
    // İlkel Çağ tamamlanmışsa Antik Mısır əlavə et
    if (isPrimitiveAgeCompleted()) {
      sections.push('egypt-1', 'egypt-2', 'egypt-3', 'egypt-4', 'egypt-5'); // Antik Mısır səhifələri
    }
    
    // Antik Mısır tamamlanmışsa Antik Roma əlavə et
    if (isEgyptCompleted()) {
      sections.push('rome-1', 'rome-2', 'rome-3', 'rome-4', 'rome-5'); // Antik Roma səhifələri
    }
    
    // Antik Roma tamamlanmışsa Antik Çin əlavə et
    if (isRomeCompleted()) {
      sections.push('china-1', 'china-2', 'china-3', 'china-4', 'china-5'); // Antik Çin səhifələri
    }
    
    // Antik Çin tamamlanmışsa Orta Çağ Şərq əlavə et
    if (isChinaCompleted()) {
      sections.push('middle-east-1', 'middle-east-2', 'middle-east-3', 'middle-east-4', 'middle-east-5'); // Orta Çağ Şərq səhifələri
    }
    
    // Orta Çağ Şərq tamamlanmışsa Orta Çağ Qərb əlavə et
    if (isMiddleEastCompleted()) {
      sections.push('middle-west-1', 'middle-west-2', 'middle-west-3', 'middle-west-4', 'middle-west-5'); // Orta Çağ Qərb səhifələri
    }
    
    // Orta Çağ Qərb tamamlanmışsa Rönesans əlavə et
    if (isMiddleWestCompleted()) {
      sections.push('renaissance-1', 'renaissance-2', 'renaissance-3', 'renaissance-4', 'renaissance-5'); // Rönesans səhifələri
    }
    
    // Rönesans tamamlanmışsa Modern Çağ əlavə et
    if (isRenaissanceCompleted()) {
      sections.push('modern-1', 'modern-2', 'modern-3', 'modern-4', 'modern-5'); // Modern Çağ səhifələri
    }
    
    return sections;
  };

  // Antik Çağ mədəniyyətləri tamamilə silindi
  /*
    egypt: {
      id: 'egypt',
      name: 'Qədim Misir',
      description: 'Nil çayı boyunca məhşur piramidlər və faraonlar mədəniyyəti',
      color: 'from-yellow-600 to-amber-500',
      textColor: 'text-yellow-100',
      icon: '🏺',
      benefits: ['Güclü memarlıq', 'Mistik güclər', 'Nil çayının bereketindən yararlanma'],
      sections: [
        {
          id: 'egypt-1',
          name: 'Misir 1',
          bgColor: 'from-yellow-900 via-amber-800 to-orange-900',
          features: [
            { id: 'pyramid_basic', name: 'Piramid İnşaatı', icon: '🔺', cost: 300, x: 25, y: 65 },
            { id: 'hieroglyphs', name: 'Hiroqlif Yazısı', icon: '📜', cost: 300, x: 50, y: 40 },
            { id: 'mummification', name: 'Mumyalama', icon: '🏺', cost: 300, x: 75, y: 70 },
            { id: 'nile_farming', name: 'Nil Çiftçiliyi', icon: '🌾', cost: 300, x: 40, y: 80 },
            { id: 'pharaoh_rule', name: 'Faraon Hakimiyyəti', icon: '👑', cost: 300, x: 60, y: 55 }
          ]
        }
        // Digər səhifələr buraya əlavə olunacaq
      ]
    },
    rome: {
      id: 'rome',
      name: 'Qədim Roma',
      description: 'Güclü ordular və qanunlarla dünyaya hökmranlıq edən imperiya', 
      color: 'from-red-700 to-red-500',
      textColor: 'text-red-100',
      icon: '🏛️',
      benefits: ['Güclü hərbi sistem', 'Qanun və nizamlar', 'Mükəmməl yol şəbəkəsi'],
      sections: [
        {
          id: 'rome-1',
          name: 'Roma 1',
          bgColor: 'from-red-900 via-red-800 to-orange-900',
          features: [
            { id: 'legion_army', name: 'Legyon Ordusu', icon: '⚔️', cost: 300, x: 30, y: 60 },
            { id: 'roman_law', name: 'Roma Hüququ', icon: '⚖️', cost: 300, x: 55, y: 45 },
            { id: 'aqueducts', name: 'Su Kanalları', icon: '🌊', cost: 300, x: 70, y: 75 },
            { id: 'colosseum', name: 'Kolosseum', icon: '🏟️', cost: 300, x: 45, y: 35 },
            { id: 'republic', name: 'Respublika', icon: '🏛️', cost: 300, x: 25, y: 85 }
          ]
        }
      ]
    },
    china: {
      id: 'china',
      name: 'Qədim Çin',
      description: 'Filosofiya və icadlarla zəngin olan Uzaq Şərq mədəniyyəti',
      color: 'from-purple-700 to-purple-500', 
      textColor: 'text-purple-100',
      icon: '🏮',
      benefits: ['İcadlar və texnologiya', 'Filosofiya və müdriklik', 'İpək Yolu ticarəti'],
      sections: [
        {
          id: 'china-1', 
          name: 'Çin 1',
          bgColor: 'from-purple-900 via-purple-800 to-indigo-900',
          features: [
            { id: 'great_wall', name: 'Böyük Divar', icon: '🧱', cost: 300, x: 35, y: 55 },
            { id: 'paper_invention', name: 'Kağız İcadı', icon: '📄', cost: 300, x: 60, y: 40 },
            { id: 'silk_road', name: 'İpək Yolu', icon: '🐫', cost: 300, x: 25, y: 75 },
            { id: 'confucius', name: 'Konfutsi Fəlsəfəsi', icon: '👨‍🏫', cost: 300, x: 70, y: 65 },
            { id: 'gunpowder', name: 'Barıt İcadı', icon: '💥', cost: 300, x: 50, y: 80 }
          ]
        }
      ]
    }
  */

  // Galaktik Çağ Bölümləri - Antik Roma strukturunun bire bir kopyası ancaq gri rəng və 1 səhifə, 5 kart
  const GALACTIC_AGE_SECTIONS = [
    {
      id: 'galactic-1',
      title: 'Galaktik Çağ - 1',
      bgColor: 'from-gray-700 via-slate-600 to-gray-700',
      textColor: 'text-gray-100',
      features: [
        { id: 'space_station', name: 'Laniakea Protokolu', icon: Handshake, unlocked: false, description: 'Dünya dövlətləri və korporasiyalar 2086-cı ildə ilk dəfə qeyri-planetar resurs idarəsi üzrə razılaşma imzalayır. Kosmik genişlənmə çağının rəsmi başlanğıcı.', position: { x: 20, y: 25 }, cost: 920 },
        { id: 'warp_drive', name: 'İlk Kvant Anlaşmazlığı', icon: Swords, unlocked: false, description: 'Yerin və Marsın süni intellekt idarə sistemləri arasında ilk dəfə protokol uyğunsuzluğu baş verir. Qalaktik diplomatik çətinliklərin başlanğıcı.', position: { x: 50, y: 35 }, cost: 940 },
        { id: 'quantum_computer', name: 'Andromeda Portu', icon: Signal, unlocked: false, description: 'Uzaq qalaktikalardan gələn ilk rəsmi siqnallar süni intellektlər tərəfindən deşifrə olunur. Qalaktiklərarası əlaqənin qurulması.', position: { x: 80, y: 45 }, cost: 960 },
        { id: 'artificial_gravity', name: 'Multisivilizasiya Müqaviləsi', icon: Brain, unlocked: false, description: 'Yer və ilk kəşf edilmiş qalaktik ağıl formaları arasında rəsmi qarşılıqlı tanınma və əməkdaşlıq sənədi imzalanır. Kosmik diplomatik çağ.', position: { x: 35, y: 65 }, cost: 980 },
        { id: 'fusion_reactor', name: 'Qaranlıq Enerji', icon: Zap, unlocked: false, description: 'Kvant enerji sistemləri vasitəsilə ilk dəfə qaranlıq enerji istifadəyə alınır. Kainatın genişlənməsindən enerji çıxarma texnologiyası.', position: { x: 70, y: 75 }, cost: 1000 }
      ]
    }
  ];

  // Mədəniyyət handler-ləri silindi - antik çağda yenidən əlavə ediləcək

  // CRITICAL FIX: Force reload features data - State update problemi həll edilir
  const [isRefreshing, setIsRefreshing] = useState(false);
  
  useEffect(() => {
    const loadCityData = async () => {
      if (!user?.id) {
        console.log('❌ City: User ID yoxdur, data loading dayandırılır');
        return;
      }
      
      setIsRefreshing(true);
      console.log('🏙️ City: FORCE FEATURES RELOAD başladı...');
      
      try {
        // User unlocked features FORCE al və state update et
        const featuresUrl = `/api/users/${user.id}/unlocked-features?forceRefresh=${Date.now()}`;
        console.log('📡 City: Features API çağırılır:', featuresUrl);
        
        const featuresResponse = await fetch(featuresUrl);
        if (featuresResponse.ok) {
          const features = await featuresResponse.json();
          
          console.log('✅ FEATURES API RESPONSE:', {
            status: featuresResponse.status,
            featuresCount: features.length,
            features: features
          });
          
          // FORCE STATE UPDATE (normalized)
          setUserUnlockedFeatures(normalizeFeaturesList(features));
          console.log('🎯 FEATURES STATE FORCE UPDATE edildi:', features.length, 'features');
          
          // Delay sonra state check et
          setTimeout(() => {
            console.log('⏰ DELAYED STATE CHECK - userUnlockedFeatures.length:', userUnlockedFeatures.length);
          }, 1000);
          
        } else {
          console.error('❌ Features API ERROR:', featuresResponse.status, featuresResponse.statusText);
        }
        
        console.log(`💰 USER CONTEXT: ${user.coins} coins, ${user.xp} XP`);
        
      } catch (error) {
        console.error('❌ City data loading error:', error);
      } finally {
        setIsRefreshing(false);
      }
    };
    
    // Delay ilə features al - context yüklənsin deyə
    const timer = setTimeout(() => {
      loadCityData();
    }, 500);
    
    return () => clearTimeout(timer);
  }, [user?.id]);

  // WebSocket listener (sadələşdirilmiş)
  useEffect(() => {
    if (!lastMessage) return;
    try {
      const messageData = typeof lastMessage === 'string' ? JSON.parse(lastMessage) : lastMessage;
      if (messageData.type === 'focus_session_completed' && messageData.userId === user?.id) {
        console.log('🎯 City: Focus session completed via WebSocket');
        if (messageData.updatedUser) {
          updateUserData({
            coins: messageData.updatedUser.coins,
            xp: messageData.updatedUser.xp
          });
        }
      }
    } catch {
      // ignore parse errors
    }
  }, [lastMessage, user?.id, updateUserData]);

  // Mədəniyyət useEffect-i silindi - antik çağda yenidən əlavə ediləcək

  // Loading animation effect - bitdikdən sonra oyun menyusuna keç
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
      // ShowGameMenu artıq varsayılan true olduğu üçün təkrar set etməyə ehtiyac yoxdur
    }, 4000); // 4 saniyə loading

    // Character evolution animation
    const evolutionTimer = setInterval(() => {
      setCurrentEra(prev => (prev + 1) % EVOLUTION_STAGES.length);
    }, 1000); // Hər saniyə karakter dəyişir

    return () => {
      clearTimeout(timer);
      clearInterval(evolutionTimer);
    };
  }, []);

  // Scroll handler
  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const element = e.currentTarget;
    setScrollPosition(element.scrollTop);
  };

  // Ayak izi ilerlemesi ekleme fonksiyonu - sıralı açılma göre
  const addFootprintTrail = (featureId: string) => {
    // Footprint trails tamamilə sıfırlandı - böyük gri dairələr əlavə edilməyəcək
    // Sadəcə kiçik ayaq izləri CSS-də qalır
    console.log(`👣 Footprint trail disabled - only small CSS footprints remain`);
  };

  // Sıradaki açılabilir feature'ı bul - XP reward database'ə əsasən
  const getNextUnlockableFeature = () => {
    return FEATURE_ORDER.find(featureId => getXpRewardForFeature(featureId) === null);
  };

  // Feature açılabilir mi kontrol et
  const canUnlockFeature = (featureId: string) => {
    const nextUnlockable = getNextUnlockableFeature();
    return nextUnlockable === featureId;
  };

  // Kart XP ödülü alıb almadığını kontrol et - database'dən
  const hasXpReward = (featureId: string): boolean => {
    return userUnlockedFeatures.some(uf => uf.featureId === featureId);
  };

  // Section tapma funksiyası - bütün çağlar üçün universal
  const getSectionFromId = (sectionId: string) => {
    // İlkel Çağ səhifələri
    if (sectionId.startsWith('primitive-')) {
      return MAP_SECTIONS.find(s => s.id === sectionId);
    }
    
    // Antik Mısır səhifələri
    if (sectionId.startsWith('egypt-')) {
      return ANCIENT_EGYPT_SECTIONS.find(s => s.id === sectionId);
    }
    
    // Antik Roma səhifələri
    if (sectionId.startsWith('rome-')) {
      return ANCIENT_ROME_SECTIONS.find(s => s.id === sectionId);
    }
    
    // Antik Çin səhifələri
    if (sectionId.startsWith('china-')) {
      return ANCIENT_CHINA_SECTIONS.find(s => s.id === sectionId);
    }
    
    // Orta Çağ Şərq səhifələri
    if (sectionId.startsWith('middle-east-')) {
      return MIDDLE_AGE_EAST_SECTIONS.find(s => s.id === sectionId);
    }
    
    // Orta Çağ Qərb səhifələri
    if (sectionId.startsWith('middle-west-')) {
      return MIDDLE_AGE_WEST_SECTIONS.find(s => s.id === sectionId);
    }
    
    // Rönesans səhifələri
    if (sectionId.startsWith('renaissance-')) {
      return RENAISSANCE_SECTIONS.find(s => s.id === sectionId);
    }
    
    // Modern Çağ səhifələri
    if (sectionId.startsWith('modern-')) {
      return MODERN_AGE_SECTIONS.find(s => s.id === sectionId);
    }
    
    // Galaktik Çağ səhifələri
    if (sectionId.startsWith('galactic-')) {
      return GALACTIC_AGE_SECTIONS.find(s => s.id === sectionId);
    }
    
    return null;
  };

  // Səhifə kilit sistemi helper funksiyalar
  const getPrimitiveSectionFeatureIds = () => {
    return getPrimitiveAgeFeatureIds(); // MAP_SECTIONS əsasında həqiqi primitive kartlar
  };

  const areAllPrimitiveFeaturesUnlocked = () => {
    const primitiveFeatures = getPrimitiveSectionFeatureIds();
    return primitiveFeatures.every(featureId => getXpRewardForFeature(featureId) !== null);
  };

  const handleUnlockNextAge = () => {
    if (areAllPrimitiveFeaturesUnlocked()) {
      // Bronze ve Iron section-ları açılır
      setUnlockedSections(prev => [...prev, 'bronze', 'iron']);
      console.log('🎯 Next ages unlocked: Bronze and Iron Age accessible!');
    } else {
      alert('Əvvəlcə İlkel Çağın bütün kartlarını açmalısınız!');
    }
  };

  const handleFeatureClick = (featureId: any, sectionId: string) => {
    console.log(`🎯 Feature clicked:`, featureId, `in section: ${sectionId}`);
    console.log(`🔍 FeatureId type:`, typeof featureId, `value:`, featureId);
    
    // featureId string olmadığı halda obyektdən id-ni çıxar
    const actualFeatureId = typeof featureId === 'string' ? featureId : featureId?.id;
    console.log(`🔍 Actual featureId:`, actualFeatureId);
    
    // Antik Mısır kəşfiyyatları üçün
    if (sectionId?.startsWith('egypt-')) {
      console.log(`🏺 Antik Mısır kartı clicked: ${actualFeatureId}`);
      
      // Antik Mısır feature-ı tap
      const section = ANCIENT_EGYPT_SECTIONS.find(s => s.id === sectionId);
      const feature = section?.features.find(f => f.id === actualFeatureId);
      
      if (!feature) {
        console.warn(`⚠️ Antik Mısır feature tapılmadı: ${actualFeatureId}`);
        return;
      }
      
      console.log('✅ Antik Mısır feature tapıldı:', feature.name);
      
      // Debug: Modal state before setting
      console.log('🐛 Modal state BEFORE:', { isModalOpen, selectedSection, selectedFeature: selectedFeature?.name });
      
      // Antik Mısır modal açılışı - İlkel Çağdakı kimi tam funksional
      setSelectedFeature(feature);
      setSelectedSection(sectionId);
      setIsModalOpen(true);
      
      // Debug: Modal state after setting
      setTimeout(() => {
        console.log('🐛 Modal state AFTER:', { isModalOpen: true, selectedSection: sectionId, selectedFeature: feature.name });
      }, 100);
      return;
    }
    
    // Antik Roma kəşfiyyatları üçün
    if (sectionId?.startsWith('rome-')) {
      console.log(`🏛️ Antik Roma kartı clicked: ${actualFeatureId}`);
      
      // Antik Roma feature-ı tap
      const section = ANCIENT_ROME_SECTIONS.find(s => s.id === sectionId);
      const feature = section?.features.find(f => f.id === actualFeatureId);
      
      if (!feature) {
        console.warn(`⚠️ Antik Roma feature tapılmadı: ${actualFeatureId}`);
        return;
      }
      
      console.log('✅ Antik Roma feature tapıldı:', feature.name);
      
      // Roma modal açılışı - Antik Mısır kimi tam funksional
      setSelectedFeature(feature);
      setSelectedSection(sectionId);
      setIsModalOpen(true);
      return;
    }
    
    // Antik Çin kəşfiyyatları üçün
    if (sectionId?.startsWith('china-')) {
      console.log(`🏯 Antik Çin kartı clicked: ${actualFeatureId}`);
      
      // Antik Çin feature-ı tap
      const section = ANCIENT_CHINA_SECTIONS.find(s => s.id === sectionId);
      const feature = section?.features.find(f => f.id === actualFeatureId);
      
      if (!feature) {
        console.warn(`⚠️ Antik Çin feature tapılmadı: ${actualFeatureId}`);
        return;
      }
      
      console.log('✅ Antik Çin feature tapıldı:', feature.name);
      
      // Çin modal açılışı - digər antik sivilizasiyalar kimi tam funksional
      setSelectedFeature(feature);
      setSelectedSection(sectionId);
      setIsModalOpen(true);
      return;
    }
    
    // Orta Çağ Şərq kəşfiyyatları üçün
    if (sectionId?.startsWith('middle-east-')) {
      console.log(`🏰 Orta Çağ Şərq kartı clicked: ${actualFeatureId}`);
      
      // Orta Çağ Şərq feature-ı tap
      const section = MIDDLE_AGE_EAST_SECTIONS.find(s => s.id === sectionId);
      const feature = section?.features.find(f => f.id === actualFeatureId);
      
      if (!feature) {
        console.warn(`⚠️ Orta Çağ Şərq feature tapılmadı: ${actualFeatureId}`);
        return;
      }
      
      console.log('✅ Orta Çağ Şərq feature tapıldı:', feature.name);
      
      // Orta Çağ Şərq modal açılışı - Antik Roma kimi tam funksional
      setSelectedFeature(feature);
      setSelectedSection(sectionId);
      setIsModalOpen(true);
      return;
    }
    
    // Orta Çağ Qərb kəşfiyyatları üçün
    if (sectionId?.startsWith('middle-west-')) {
      console.log(`🏰 Orta Çağ Qərb kartı clicked: ${actualFeatureId}`);
      
      // Orta Çağ Qərb feature-ı tap
      const section = MIDDLE_AGE_WEST_SECTIONS.find(s => s.id === sectionId);
      const feature = section?.features.find(f => f.id === actualFeatureId);
      
      if (!feature) {
        console.warn(`⚠️ Orta Çağ Qərb feature tapılmadı: ${actualFeatureId}`);
        return;
      }
      
      console.log('✅ Orta Çağ Qərb feature tapıldı:', feature.name);
      
      // Orta Çağ Qərb modal açılışı - Orta Çağ Şərq kimi tam funksional
      setSelectedFeature(feature);
      setSelectedSection(sectionId);
      setIsModalOpen(true);
      return;
    }
    
    // Rönesans kəşfiyyatları üçün
    if (sectionId?.startsWith('renaissance-')) {
      console.log(`🎨 Rönesans kartı clicked: ${actualFeatureId}`);
      
      // Rönesans feature-ı tap
      const section = RENAISSANCE_SECTIONS.find(s => s.id === sectionId);
      const feature = section?.features.find(f => f.id === actualFeatureId);
      
      if (!feature) {
        console.warn(`⚠️ Rönesans feature tapılmadı: ${actualFeatureId}`);
        return;
      }
      
      console.log('✅ Rönesans feature tapıldı:', feature.name);
      
      // Rönesans modal açılışı - Orta Çağ sistemləri kimi tam funksional
      setSelectedFeature(feature);
      setSelectedSection(sectionId);
      setIsModalOpen(true);
      return;
    }
    
    // Modern Çağ kəşfiyyatları üçün
    if (sectionId?.startsWith('modern-')) {
      console.log(`⚡ Modern Çağ kartı clicked: ${actualFeatureId}`);
      
      // Modern Çağ feature-ı tap
      const section = MODERN_AGE_SECTIONS.find(s => s.id === sectionId);
      const feature = section?.features.find(f => f.id === actualFeatureId);
      
      if (!feature) {
        console.warn(`⚠️ Modern Çağ feature tapılmadı: ${actualFeatureId}`);
        return;
      }
      
      console.log('✅ Modern Çağ feature tapıldı:', feature.name);
      
      // Modern Çağ modal açılışı - Rönesans sistemi kimi tam funksional
      setSelectedFeature(feature);
      setSelectedSection(sectionId);
      setIsModalOpen(true);
      return;
    }
    
    // Galaktik Çağ kəşfiyyatları üçün
    if (sectionId?.startsWith('galactic-')) {
      console.log(`🚀 Galaktik Çağ kartı clicked: ${actualFeatureId}`);
      
      // Galaktik Çağ feature-ı tap
      const section = GALACTIC_AGE_SECTIONS.find(s => s.id === sectionId);
      const feature = section?.features.find(f => f.id === actualFeatureId);
      
      if (!feature) {
        console.warn(`⚠️ Galaktik Çağ feature tapılmadı: ${actualFeatureId}`);
        return;
      }
      
      console.log('✅ Galaktik Çağ feature tapıldı:', feature.name);
      
      // Galaktik Çağ modal açılışı - Modern Çağ sistemi kimi tam funksional
      setSelectedFeature(feature);
      setSelectedSection(sectionId);
      setIsModalOpen(true);
      return;
    }

    // Galaktik Çağ kəşfiyyatları üçün
    if (sectionId?.startsWith('galactic-')) {
      console.log(`🚀 Galaktik Çağ kartı clicked: ${actualFeatureId}`);
      
      // Galaktik Çağ feature-ı tap
      const section = GALACTIC_AGE_SECTIONS.find(s => s.id === sectionId);
      const feature = section?.features.find(f => f.id === actualFeatureId);
      
      if (!feature) {
        console.warn(`⚠️ Galaktik Çağ feature tapılmadı: ${actualFeatureId}`);
        return;
      }
      
      console.log('✅ Galaktik Çağ feature tapıldı:', feature.name);
      
      // Galaktik Çağ modal açılışı - Roma kimi tam funksional
      setSelectedFeature(feature);
      setSelectedSection(sectionId);
      setIsModalOpen(true);
      return;
    }
    
    // İlkel Çağ kartları üçün mövcud sistem
    const section = MAP_SECTIONS.find(s => s.id === sectionId);
    const feature = section?.features.find(f => f.id === actualFeatureId);
    
    if (!feature) return;
    
    // Açılan kartlar - sadəcə məlumat modalı göstər
    if (userUnlockedFeatures.some(uf => normalizeFeatureId(uf.featureId) === normalizeFeatureId(actualFeatureId))) {
      setSelectedFeature(feature);
      setSelectedSection(sectionId);
      setIsModalOpen(true);
      return;
    }
    
    // Açılmamış kartlar - sırada olub olmadığını yoxla
    if (!canUnlockFeature(actualFeatureId)) {
      alert('Bu özelliği açmak için önce diğer özellikleri sırayla açmalısınız!');
      return;
    }
    
    // Açıla bilən kartın modalını aç
    setSelectedFeature(feature);
    setSelectedSection(sectionId);
    setIsModalOpen(true);
  };

  const handleUnlockFeature = async () => {
    if (!selectedFeature || !user) {
      console.log('🚫 HandleUnlockFeature: Missing feature or user', { selectedFeature, user });
      return;
    }
    
    // DUPLICATE CLICK PROTECTION
    if (isUnlocking) {
      console.log('⚠️ DUPLICATE CLICK PREVENTED - İşlem devam ediyor');
      return;
    }
    
    // Kart zaten açılmış mı kontrol et
    const isAlreadyUnlocked = userUnlockedFeatures.some(uf => normalizeFeatureId(uf.featureId) === normalizeFeatureId(selectedFeature.id));
    if (isAlreadyUnlocked) {
      console.log('⚠️ ALREADY UNLOCKED - Kart zaten açıq');
      alert('Bu kart zaten açılmış!');
      return;
    }
    
    setIsUnlocking(true);
    
    console.log('🔓 UNLOCK ATTEMPT:', {
      featureName: selectedFeature.name,
      cost: selectedFeature.cost,
      userCoins: user.coins,
      canAfford: selectedFeature.cost === 0 || user.coins >= selectedFeature.cost
    });
    
    // Para yeterli mi kontrol et (0 coin olan özellikler için özel durum)
    if (selectedFeature.cost > 0 && user.coins < selectedFeature.cost) {
      alert('Yeterli paranız yok!');
      setIsUnlocking(false);
      return;
    }
    
    try {
      // Sunucuya coin harcama isteği gönder
      const response = await fetch('/api/users/spend-coins', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          userId: user.id, 
          amount: selectedFeature.cost,
          reason: `City feature unlock: ${selectedFeature.name}`,
          featureId: selectedFeature.id, // Feature ID də göndər
          giveXpReward: true // XP reward sistemi aktif
        })
      });
      
      if (response.ok) {
        const updatedUser = await response.json();
        
        console.log(`🔓 Feature unlocked: ${selectedFeature.id} for ${selectedFeature.cost} coins - backend XP reward handled`);
        
        // Backend'dən gələn user data ilə güncellə
        updateUserData({
          coins: updatedUser.coins,
          xp: updatedUser.xp
        });
        
        // Özellik açıldı - sadəcə database istifadə edilir
        
        // XP reward sistemi üçün unlocked features-i yenilə
        const xpReward = getXpReward(selectedFeature.id);
        const newUnlockedFeature = {
          id: Date.now(), // Temp ID
          userId: user.id,
          featureId: normalizeFeatureId(selectedFeature.id),
          xpReward: xpReward,
          unlockedAt: new Date().toISOString()
        };
        setUserUnlockedFeatures(prev => [...prev, newUnlockedFeature]);
        
        // Server reconciliation: fetch fresh user and unlocked features shortly after
        setTimeout(async () => {
          try {
            const uRes = await fetch(`/api/users/${user.id}?t=${Date.now()}`);
            if (uRes.ok) {
              const freshUser = await uRes.json();
              updateUserData({ coins: freshUser.coins, xp: freshUser.xp });
            }
          } catch {}
          try {
            const targetId = normalizeFeatureId(selectedFeature.id);
            const maxAttempts = 8;
            const attemptDelayMs = 250;

            const mergeAndSet = (feats: any[]) => {
              setUserUnlockedFeatures((prev: any[]) => {
                const byFeatureId: Record<string, any> = {};
                for (const f of prev || []) {
                  if (f && f.featureId) byFeatureId[normalizeFeatureId(f.featureId)] = f;
                }
                for (const f of feats || []) {
                  if (f && f.featureId) byFeatureId[normalizeFeatureId(f.featureId)] = f;
                }
                return Object.values(byFeatureId);
              });
            };

            let attempts = 0;
            const poll = async () => {
              attempts += 1;
              try {
                const fRes = await fetch(`/api/users/${user.id}/unlocked-features?t=${Date.now()}`);
                if (fRes.ok) {
                  const feats = normalizeFeaturesList(await fRes.json());
                  const found = feats.some(f => normalizeFeatureId(f.featureId) === targetId);
                  mergeAndSet(feats);
                  if (found) return; // stop polling once server confirms
                }
              } catch {}
              if (attempts < maxAttempts) setTimeout(poll, attemptDelayMs);
            };

            // initial poll kick-off
            poll();
          } catch {}
        }, 200);
        
        // Ayak izi ilerlemesi dərhal ekle
        // addFootprintTrail(selectedFeature.id); // SİLİNDİ - böyük gri dairələr əlavə edilməyəcək
        
      } else {
        alert('Kart açma işlemi başarısız!');
        setIsUnlocking(false);
        return;
      }
    } catch (error) {
      console.error('Error unlocking feature:', error);
      alert('Bir hata oluştu!');
      setIsUnlocking(false);
      return;
    } finally {
      // Her zaman loading state-i təmizlə
      setIsUnlocking(false);
    }
    
    // Modal'ı kapat
    setIsModalOpen(false);
    setSelectedFeature(null);
  };

  // Proqres hesablama
  const totalFeatures = MAP_SECTIONS.reduce((acc, section) => acc + section.features.length, 0);
  const unlockedCount = userUnlockedFeatures.length;
  const progressPercentage = (unlockedCount / totalFeatures) * 100;

  // XP mükafatını göstərmək üçün helper function
  const getXpRewardForFeature = (featureId: string): number | null => {
    const unlockedFeature = userUnlockedFeatures.find(f => normalizeFeatureId(f.featureId) === normalizeFeatureId(featureId));
    return unlockedFeature ? unlockedFeature.xpReward : null;
  };

  // XP Reward hesablama - düzgün selectedFeature-dan alınacaq
  const getXpReward = (featureId: string): number => {
    // CRITICAL FIX: selectedFeature-dan cost alınacaq, çünki featureId müxtəlif çağlarda təkrarlana bilər
    // "empire" kartı həm İlkel Çağda (2800), həm də Antik Roma-da (360) var!
    if (selectedFeature && selectedFeature.id === featureId) {
      return featureId === 'gathering' ? 10 : selectedFeature.cost;
    }
    
    // Əgər selectedFeature yoxdursa, database-dən tap
    const existingReward = getXpRewardForFeature(featureId);
    if (existingReward !== null) {
      return existingReward;
    }
    
    // Son çarə - çağ sırası ilə axtarış (amma selectedFeature olmalıdır)
    // İlkel Çağ kartları üçün
    const primitiveFeature = MAP_SECTIONS.flatMap(section => section.features).find(f => f.id === featureId);
    if (primitiveFeature) {
      return featureId === 'gathering' ? 10 : primitiveFeature.cost;
    }
    
    // Antik Mısır kartları üçün
    const egyptFeature = ANCIENT_EGYPT_SECTIONS.flatMap(section => section.features).find(f => f.id === featureId);
    if (egyptFeature) {
      return egyptFeature.cost;
    }
    
    // Antik Roma kartları üçün
    const romeFeature = ANCIENT_ROME_SECTIONS.flatMap(section => section.features).find(f => f.id === featureId);
    if (romeFeature) {
      return romeFeature.cost;
    }
    
    // Antik Çin kartları üçün
    const chinaFeature = ANCIENT_CHINA_SECTIONS.flatMap(section => section.features).find(f => f.id === featureId);
    if (chinaFeature) {
      return chinaFeature.cost;
    }
    
    // Orta Çağ Şərq kartları üçün
    const middleEastFeature = MIDDLE_AGE_EAST_SECTIONS.flatMap(section => section.features).find(f => f.id === featureId);
    if (middleEastFeature) {
      return middleEastFeature.cost;
    }
    
    // Orta Çağ Qərb kartları üçün
    const middleWestFeature = MIDDLE_AGE_WEST_SECTIONS.flatMap(section => section.features).find(f => f.id === featureId);
    if (middleWestFeature) {
      return middleWestFeature.cost;
    }
    
    // Rönesans kartları üçün
    const renaissanceFeature = RENAISSANCE_SECTIONS.flatMap(section => section.features).find(f => f.id === featureId);
    if (renaissanceFeature) {
      return renaissanceFeature.cost;
    }
    
    // Modern Çağ kartları üçün
    const modernFeature = MODERN_AGE_SECTIONS.flatMap(section => section.features).find(f => f.id === featureId);
    if (modernFeature) {
      return modernFeature.cost;
    }
    
    // Galaktik Çağ kartları üçün
    const galacticFeature = GALACTIC_AGE_SECTIONS.flatMap(section => section.features).find(f => f.id === featureId);
    if (galacticFeature) {
      return galacticFeature.cost;
    }
    
    return 0; // Kart tapılmadı
  };

  // Potansiyel XP mükafatını hesablamaq üçün (modal-da göstərmək üçün)
  const getPotentialXpReward = (featureId: string): number => {
    // Əgər kart artıq açıldıbsa, database-dən real XP mükafatını gətir
    const existingReward = getXpRewardForFeature(featureId);
    if (existingReward) return existingReward;
    
    // Modal-da göstərmək üçün - Rönesans kartları üçün 1:1 cost = XP sistemi
    const renaissanceFeature = RENAISSANCE_SECTIONS.flatMap(section => section.features).find(f => f.id === featureId);
    if (renaissanceFeature) {
      return renaissanceFeature.cost; // Modal-da cost = XP göstər (Roma sistemi ilə eyni)
    }
    
    // Modern Çağ kartları üçün - sadəcə coin cost-u göstər
    const modernFeature = MODERN_AGE_SECTIONS.flatMap(section => section.features).find(f => f.id === featureId);
    if (modernFeature) {
      return modernFeature.cost; // Modal-da cost = XP göstər
    }
    
    // Galaktik Çağ kartları üçün - sadəcə coin cost-u göstər
    const galacticFeature = GALACTIC_AGE_SECTIONS.flatMap(section => section.features).find(f => f.id === featureId);
    if (galacticFeature) {
      return galacticFeature.cost; // Modal-da cost = XP göstər
    }
    
    // Digər çağlar üçün normal getXpReward istifadə et
    return getXpReward(featureId);
  };

  // Çağ-spesifik maksimum XP hesablama
  const getPrimitiveAgeMaxXp = (): number => {
    return 3635; // İlkel Çağ toplam XP
  };

  // Antik Mısır maksimum XP hesablama
  const getAncientEgyptMaxXp = (): number => {
    return 6500; // Antik Mısır toplam XP (220×5 + 240×5 + 260×5 + 280×5 + 300×5)
  };

  // Antik Roma maksimum XP hesablama  
  const getAncientRomeMaxXp = (): number => {
    return 9000; // Antik Roma toplam XP (320×5 + 340×5 + 360×5 + 380×5 + 400×5)
  };

  // Antik Çin maksimum XP hesablama
  const getAncientChinaMaxXp = (): number => {
    return 11500; // Antik Çin toplam XP (420×5 + 440×5 + 460×5 + 480×5 + 500×5)
  };

  // Orta Çağ Şərq maksimum XP hesablama
  const getMiddleEastMaxXp = (): number => {
    return 14000; // Orta Çağ Şərq toplam XP (520×5 + 540×5 + 560×5 + 580×5 + 600×5)
  };

  // Orta Çağ Qərb maksimum XP hesablama
  const getMiddleWestMaxXp = (): number => {
    return 16500; // Orta Çağ Qərb toplam XP (620×5 + 640×5 + 660×5 + 680×5 + 700×5)
  };

  // Rönesans maksimum XP hesablama
  const getRenaissanceMaxXp = (): number => {
    return 19000; // Rönesans toplam XP (720×5 + 740×5 + 760×5 + 780×5 + 800×5)
  };

  // Modern Çağ maksimum XP hesablama
  const getModernAgeMaxXp = (): number => {
    return 21500; // Modern Çağ toplam XP (820×5 + 840×5 + 860×5 + 880×5 + 900×5 = 21500)
  };

  // Rönesans açılma kontrolü
  const isRenaissanceUnlocked = () => {
    const requiredXp = 61135; // Total XP needed including Middle West completion (44635 + 16500)
    const currentTotalXp = getTotalUserXp();
    console.log(`🎨 Renaissance unlock check: ${currentTotalXp}/${requiredXp} XP`);
    
    // Orta Çağ Şərq və Qərb-in hər ikisi tamamlanmalıdır
    const isMiddleEastDone = isMiddleEastCompleted();
    const isMiddleWestDone = isMiddleWestCompleted();
    
    return currentTotalXp >= requiredXp && isMiddleEastDone && isMiddleWestDone;
  };

  // Modern Çağ açılma kontrolü
  const isModernAgeUnlocked = () => {
    const requiredXp = 80135; // Total XP needed including Renaissance completion (61135 + 19000)
    const currentTotalXp = getTotalUserXp();
    
    // Bütün əvvəlki çağların kartları açılmış olmalıdır
    const primitiveFeatures = getPrimitiveAgeFeatureIds();
    const egyptFeatures = getAncientEgyptFeatureIds();
    const romeFeatures = getAncientRomeFeatureIds();
    const chinaFeatures = getAncientChinaFeatureIds();
    const middleEastFeatures = getMiddleEastFeatureIds();
    const middleWestFeatures = getMiddleWestFeatureIds();
    const renaissanceFeatures = getRenaissanceFeatureIds();
    
    const allPrimitiveUnlocked = primitiveFeatures.every(featureId => getXpRewardForFeature(featureId) !== null);
    const allEgyptUnlocked = egyptFeatures.every(featureId => getXpRewardForFeature(featureId) !== null);
    const allRomeUnlocked = romeFeatures.every(featureId => getXpRewardForFeature(featureId) !== null);
    const allChinaUnlocked = chinaFeatures.every(featureId => getXpRewardForFeature(featureId) !== null);
    const allMiddleEastUnlocked = middleEastFeatures.every(featureId => getXpRewardForFeature(featureId) !== null);
    const allMiddleWestUnlocked = middleWestFeatures.every(featureId => getXpRewardForFeature(featureId) !== null);
    const allRenaissanceUnlocked = renaissanceFeatures.every(featureId => getXpRewardForFeature(featureId) !== null);
    
    const allPreviousAgesCompleted = allPrimitiveUnlocked && allEgyptUnlocked && allRomeUnlocked && 
                                   allChinaUnlocked && allMiddleEastUnlocked && allMiddleWestUnlocked && 
                                   allRenaissanceUnlocked;
    
    console.log(`⚡ Modern Age unlock check: ${currentTotalXp}/${requiredXp} XP, All previous ages: ${allPreviousAgesCompleted}`);
    return currentTotalXp >= requiredXp && allPreviousAgesCompleted;
  };

  // Galaktik Çağ açılma kontrolü
  const isGalacticAgeUnlocked = () => {
    const requiredXp = 101635; // Total XP needed including Modern Age completion (80135 + 21500)
    const currentTotalXp = getTotalUserXp();
    
    // Bütün əvvəlki çağların kartları açılmış olmalıdır (Modern Çağ da daxil olmaqla)
    const primitiveFeatures = getPrimitiveAgeFeatureIds();
    const egyptFeatures = getAncientEgyptFeatureIds();
    const romeFeatures = getAncientRomeFeatureIds();
    const chinaFeatures = getAncientChinaFeatureIds();
    const middleEastFeatures = getMiddleEastFeatureIds();
    const middleWestFeatures = getMiddleWestFeatureIds();
    const renaissanceFeatures = getRenaissanceFeatureIds();
    const modernFeatures = getModernAgeFeatureIds();
    
    const allPrimitiveUnlocked = primitiveFeatures.every(featureId => getXpRewardForFeature(featureId) !== null);
    const allEgyptUnlocked = egyptFeatures.every(featureId => getXpRewardForFeature(featureId) !== null);
    const allRomeUnlocked = romeFeatures.every(featureId => getXpRewardForFeature(featureId) !== null);
    const allChinaUnlocked = chinaFeatures.every(featureId => getXpRewardForFeature(featureId) !== null);
    const allMiddleEastUnlocked = middleEastFeatures.every(featureId => getXpRewardForFeature(featureId) !== null);
    const allMiddleWestUnlocked = middleWestFeatures.every(featureId => getXpRewardForFeature(featureId) !== null);
    const allRenaissanceUnlocked = renaissanceFeatures.every(featureId => getXpRewardForFeature(featureId) !== null);
    const allModernUnlocked = modernFeatures.every(featureId => getXpRewardForFeature(featureId) !== null);
    
    const allPreviousAgesCompleted = allPrimitiveUnlocked && allEgyptUnlocked && allRomeUnlocked && 
                                   allChinaUnlocked && allMiddleEastUnlocked && allMiddleWestUnlocked && 
                                   allRenaissanceUnlocked && allModernUnlocked;
    
    console.log(`🚀 Galactic Age unlock check: ${currentTotalXp}/${requiredXp} XP, All previous ages: ${allPreviousAgesCompleted}`);
    return currentTotalXp >= requiredXp && allPreviousAgesCompleted;
  };

  // Rönesans üçün real XP hesablaması
  const getCurrentRenaissanceXp = () => {
    const renaissanceFeatures = RENAISSANCE_SECTIONS.flatMap(s => s.features.map(f => f.id));
    const unlockedRenaissanceFeatures = userUnlockedFeatures.filter(uf => 
      renaissanceFeatures.includes(uf.featureId)
    );
    
    const totalRenaissanceXp = unlockedRenaissanceFeatures.reduce((sum, uf) => sum + (uf.xpReward || 0), 0);
    return totalRenaissanceXp;
  };

  // Modern Çağ üçün real XP hesablaması
  const getCurrentModernAgeXp = () => {
    const modernAgeFeatures = MODERN_AGE_SECTIONS.flatMap(s => s.features.map(f => f.id));
    const unlockedModernAgeFeatures = userUnlockedFeatures.filter(uf => 
      modernAgeFeatures.includes(uf.featureId)
    );
    
    const totalModernAgeXp = unlockedModernAgeFeatures.reduce((sum, uf) => sum + (uf.xpReward || 0), 0);
    return totalModernAgeXp;
  };

  // İlkel Çağ üçün real XP hesablaması - sadəcə İlkel Çağ kartlarından alınan XP
  const getCurrentPrimitiveXp = () => {
    const primitiveFeatures = getPrimitiveAgeFeatureIds();
    const unlockedPrimitiveFeatures = userUnlockedFeatures.filter(uf => 
      primitiveFeatures.includes(uf.featureId)
    );
    
    const totalPrimitiveXp = unlockedPrimitiveFeatures.reduce((sum, uf) => sum + (uf.xpReward || 0), 0);
    return totalPrimitiveXp;
  };

  // İkili XP Sistemi: Çağ-spesifik progress bar XP hesablaması
  const getCurrentAgeXp = (): number => {
    const totalXp = user?.xp || 0;
    
    // İlkel Çağ (0-3635 XP) - sadəcə İlkel Çağ kartlarından alınan XP-ni göstər
    if (totalXp <= 3635) {
      return getCurrentPrimitiveXp();
    }
    
    // Antik Mısır (3636-10135 XP) - 3635'dan sonraki XP'yi göstər
    if (totalXp <= 10135) {
      return totalXp - 3635;
    }
    
    // Antik Roma (10136-19135 XP) - 10135'dan sonraki XP'yi göstər
    if (totalXp <= 19135) {
      return totalXp - 10135;
    }
    
    // Antik Çin (19136-30635 XP) - 19135'dan sonraki XP'yi göstər
    if (totalXp <= 30635) {
      return totalXp - 19135;
    }
    
    // Orta Çağ Şərq (30636-44635 XP) - 30635'dan sonraki XP'yi göstər
    if (totalXp <= 44635) {
      return totalXp - 30635;
    }
    
    // Orta Çağ Qərb (44636-61135 XP) - 44635'dan sonraki XP'yi göstər
    if (totalXp <= 61135) {
      return totalXp - 44635;
    }
    
    // Rönesans (61136-80135 XP) - 61135'dan sonraki XP'yi göstər
    if (totalXp <= 80135) {
      return totalXp - 61135;
    }
    
    // Modern Çağ (80136+ XP) - 80135'dan sonraki XP'yi göstər
    return totalXp - 80135;
  };

  // Cari yaş adının dinamik alınması
  const getCurrentAgeName = (): string => {
    const totalXp = user?.xp || 0;
    
    // İlkel Çağ (0-3635 XP)
    if (totalXp <= 3635) {
      return "İlkel Çağ";
    }
    
    // Antik Mısır (3636-10135 XP)
    if (totalXp <= 10135) {
      return "Antik Mısır";
    }
    
    // Antik Roma (10136-19135 XP)
    if (totalXp <= 19135) {
      return "Antik Roma";
    }
    
    // Antik Çin (19136-30635 XP)
    if (totalXp <= 30635) {
      return "Antik Çin";
    }
    
    // Orta Çağ Şərq (30636-44635 XP)
    if (totalXp <= 44635) {
      return "Orta Çağ Şərq";
    }
    
    // Orta Çağ Qərb (44636-61135 XP)
    if (totalXp <= 61135) {
      return "Orta Çağ Qərb";
    }
    
    // Rönesans (61136-80135 XP)
    if (totalXp <= 80135) {
      return "Rönesans";
    }
    
    // Modern Çağ (80136+ XP)
    return "Modern Çağ";
  };

  // Cari yaş maksimum XP-sinin dinamik alınması
  const getCurrentAgeMaxXp = (): number => {
    const totalXp = user?.xp || 0;
    
    // İlkel Çağ (0-3635 XP)
    if (totalXp <= 3635) {
      return getPrimitiveAgeMaxXp();
    }
    
    // Antik Mısır (3636-10135 XP)
    if (totalXp <= 10135) {
      return getAncientEgyptMaxXp();
    }
    
    // Antik Roma (10136-19135 XP)
    if (totalXp <= 19135) {
      return getAncientRomeMaxXp();
    }
    
    // Antik Çin (19136-30635 XP)
    if (totalXp <= 30635) {
      return getAncientChinaMaxXp();
    }
    
    // Orta Çağ Şərq (30636-44635 XP)
    if (totalXp <= 44635) {
      return getMiddleEastMaxXp();
    }
    
    // Orta Çağ Qərb (44636-61135 XP)
    if (totalXp <= 61135) {
      return getMiddleWestMaxXp();
    }
    
    // Rönesans (61136-80135 XP)
    if (totalXp <= 80135) {
      return getRenaissanceMaxXp();
    }
    
    // Modern Çağ (80136+ XP)
    return getModernAgeMaxXp();
  };

  // Ümumi kullanıcı XP (coinin yanında, heç vaxt sıfırlanmır)
  const getTotalUserXp = (): number => {
    return user?.xp || 0;
  };

  // Mədəniyyət handler funksiyası silindi - antik çağda yenidən əlavə ediləcək

  // Dinamik map sistemi silindi - antik çağda yenidən əlavə ediləcək

  // Dinamik rəng sistemi silindi - antik çağda yenidən əlavə ediləcək

  // Antik Çağ açılıb açılmadığını yoxla
  const isAncientAgeUnlocked = () => {
    const unlockedFeatures = userUnlockedFeatures.length;
    const totalXP = user?.xp || 0;
    const hasMinimumCards = unlockedFeatures >= 25;
    const hasRequiredXP = totalXP >= 3635;
    
    return hasMinimumCards && hasRequiredXP;
  };
  
  // Antik Mısır kartları üçün sıralı açılış sistemi
  const ANCIENT_EGYPT_FEATURE_ORDER = [
    // Egypt-1 kartları (sıra düzəldildi - irrigation_systems əvvəl)
    'nile_farming', 'irrigation_systems', 'hieroglyphs', 'pyramids', 'pharaoh',
    // Egypt-2 kartları 
    'art', 'medicine', 'mathematics', 'astronomy', 'music',
    // Egypt-3 kartları
    'goldwork', 'sculpture', 'textile', 'ceramics', 'jewelry',
    // Egypt-4 kartları
    'markets', 'ship_trade', 'caravans', 'currency', 'nile_transport',
    // Egypt-5 kartları
    'temples', 'gods', 'afterlife', 'priesthood', 'book_dead'
  ];

  // Antik Mısır kartının açılıb açılmadığını yoxla 
  const isEgyptFeatureUnlocked = (featureId: string) => {
    const currentIndex = ANCIENT_EGYPT_FEATURE_ORDER.indexOf(featureId);
    if (currentIndex === -1) return false;
    
    // İlk kart həmişə açıqdır (demo üçün)
    if (currentIndex === 0) return true;
    
    return false; // İndi sadəcə ilk kart açıq
  };

  // Antik Mısır kartının açıla biləcəyini yoxla (qabarıq üçün)
  const canUnlockEgyptFeature = (featureId: string) => {
    const currentIndex = ANCIENT_EGYPT_FEATURE_ORDER.indexOf(featureId);
    if (currentIndex === -1) return false;
    
    // İkinci kart qabarıq olacaq (demo üçün)  
    if (currentIndex === 1) return true;
    
    return false; // İndi sadəcə ikinci kart qabarıq
  };

  // Sıradakı Antik Mısır kartını tap
  const getNextUnlockableEgyptFeature = () => {
    return ANCIENT_EGYPT_FEATURE_ORDER.find(featureId => 
      !isEgyptFeatureUnlocked(featureId) && canUnlockEgyptFeature(featureId)
    );
  };

  // Loading Screen Component - Minimalist (həm başlangıc həm də transition üçün)
  if (isLoading || isTransitioning) {
    return (
      <div className={`h-screen w-full flex items-center justify-center bg-gradient-to-b ${EVOLUTION_STAGES[currentEra].color} overflow-hidden transition-all duration-1000`}>
        <div className="text-center">
          {/* Minimalist Road Animation */}
          <div className="mb-8">
            <div className="relative w-64 h-24 mb-6">
              {/* Simple Road */}
              <div className="absolute bottom-0 w-full h-2 bg-white/30 rounded-full"></div>
              
              {/* Large Emoji Icons */}
              <div 
                className="absolute bottom-2 text-3xl transition-all duration-1000 transform"
                style={{ 
                  left: `${(currentEra * 20) + 10}%`,
                  transform: 'translateX(-50%)',
                  filter: 'drop-shadow(1px 1px 2px rgba(0,0,0,0.5))'
                }}
              >
                {EVOLUTION_STAGES[currentEra].icon}
              </div>
              

            </div>
          </div>
          
          {/* Simple Progress Dots */}
          <div className="flex justify-center space-x-3 mb-6">
            {EVOLUTION_STAGES.map((_, index) => (
              <div
                key={index}
                className={`w-3 h-3 rounded-full transition-all duration-500 ${
                  index === currentEra ? 'bg-white' : 'bg-white/40'
                }`}
              />
            ))}
          </div>
          
          {/* Progress Bar Only */}
          <div className="w-48 bg-white/20 rounded-full h-1 mx-auto">
            <div 
              className="bg-white h-1 rounded-full transition-all duration-1000"
              style={{ width: `${((currentEra + 1) / EVOLUTION_STAGES.length) * 100}%` }}
            />
          </div>
        </div>
      </div>
    );
  }

  // Oyun Menyusu Component - Hamburger style çağ seçimi
  if (showGameMenu && !selectedAge) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-gradient-to-b from-slate-900 to-slate-700">
        <div className="w-full max-w-md mx-auto p-6 max-h-screen overflow-y-auto">
          {/* Oyun Başlığı */}
          <h1 className="text-3xl font-bold text-white text-center mb-8">
            🏛️ Mədəniyyət Oyunu
          </h1>
          
          {/* Çağ Seçimi Menyusu */}
          <div className="space-y-4">
            {/* İlkel Çağ - Həmişə açıq */}
            <div 
              onClick={() => {
                setSelectedAge('primitive');
                setShowGameMenu(false);
              }}
              className="w-full bg-gradient-to-r from-amber-700 to-orange-600 hover:from-amber-600 hover:to-orange-500 
                         text-white rounded-lg p-4 cursor-pointer transition-all duration-300 
                         transform hover:scale-105 shadow-lg hover:shadow-xl"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="text-2xl">🔥</div>
                  <div>
                    <h3 className="font-bold text-lg">İlkel Çağ</h3>
                    <p className="text-sm text-amber-100">Ateş, avcılık və ilk alətlər</p>
                  </div>
                </div>
                <div className="text-white">➤</div>
              </div>
            </div>
            
            {/* Antik Çağ - Şərtli açıq */}
            <div 
              onClick={() => {
                if (isAncientAgeUnlocked()) {
                  setSelectedAge('ancient');
                  setShowAncientCivilizations(true);
                }
              }}
              className={`w-full rounded-lg p-4 transition-all duration-300 shadow-lg
                         ${isAncientAgeUnlocked() 
                           ? 'bg-gradient-to-r from-purple-700 to-blue-600 hover:from-purple-600 hover:to-blue-500 text-white cursor-pointer transform hover:scale-105 hover:shadow-xl' 
                           : 'bg-gray-600 text-gray-400 cursor-not-allowed'
                         }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="text-2xl">🏛️</div>
                  <div>
                    <h3 className="font-bold text-lg">Antik Çağ</h3>
                    <p className="text-sm opacity-75">
                      {isAncientAgeUnlocked() 
                        ? 'Mədəniyyətlər və imperatorluqlar' 
                        : '25 kart və 3635 XP tələb olunur'
                      }
                    </p>
                  </div>
                </div>
                <div className={isAncientAgeUnlocked() ? 'text-white' : 'text-gray-500'}>
                  {isAncientAgeUnlocked() ? '➤' : '🔒'}
                </div>
              </div>
            </div>
            
            {/* Orta Çağ - Şərtli açıq */}
            <div 
              onClick={() => {
                if (isMiddleAgeUnlocked()) {
                  setSelectedAge('middle');
                  setShowMiddleCivilizations(true);
                }
              }}
              className={`w-full rounded-lg p-4 transition-all duration-300 shadow-lg
                         ${isMiddleAgeUnlocked() 
                           ? 'bg-gradient-to-r from-green-700 to-teal-600 hover:from-green-600 hover:to-teal-500 text-white cursor-pointer transform hover:scale-105 hover:shadow-xl' 
                           : 'bg-gray-600 text-gray-400 cursor-not-allowed'
                         }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="text-2xl">🏰</div>
                  <div>
                    <h3 className="font-bold text-lg">Orta Çağ</h3>
                    <p className="text-sm opacity-75">
                      {isMiddleAgeUnlocked() 
                        ? 'Şərq və Qərb mədəniyyətləri' 
                        : 'Bütün Antik çağlar və 30635 XP tələb olunur'
                      }
                    </p>
                  </div>
                </div>
                <div className={isMiddleAgeUnlocked() ? 'text-white' : 'text-gray-500'}>
                  {isMiddleAgeUnlocked() ? '➤' : '🔒'}
                </div>
              </div>
            </div>
            
            {/* Rönesans - Şərtli açıq */}
            <div 
              onClick={() => {
                if (isRenaissanceUnlocked()) {
                  setSelectedAge('renaissance');
                  setShowGameMenu(false);
                }
              }}
              className={`w-full rounded-lg p-4 transition-all duration-300 shadow-lg
                         ${isRenaissanceUnlocked() 
                           ? 'bg-gradient-to-r from-red-700 to-rose-600 hover:from-red-600 hover:to-rose-500 text-white cursor-pointer transform hover:scale-105 hover:shadow-xl' 
                           : 'bg-gray-600 text-gray-400 cursor-not-allowed'
                         }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="text-2xl">🎨</div>
                  <div>
                    <h3 className="font-bold text-lg">Rönesans</h3>
                    <p className="text-sm opacity-75">
                      {isRenaissanceUnlocked() 
                        ? 'Sənət, elm və kəşflər' 
                        : 'Bütün Orta çağlar və 58635 XP tələb olunur'
                      }
                    </p>
                  </div>
                </div>
                <div className={isRenaissanceUnlocked() ? 'text-white' : 'text-gray-500'}>
                  {isRenaissanceUnlocked() ? '➤' : '🔒'}
                </div>
              </div>
            </div>
            
            {/* Modern Çağ - Şərtli açıq */}
            <div 
              onClick={() => {
                if (isModernAgeUnlocked()) {
                  setSelectedAge('modern');
                  setShowGameMenu(false);
                }
              }}
              className={`w-full rounded-lg p-4 transition-all duration-300 shadow-lg
                         ${isModernAgeUnlocked() 
                           ? 'bg-gradient-to-r from-blue-700 to-indigo-600 hover:from-blue-600 hover:to-indigo-500 text-white cursor-pointer transform hover:scale-105 hover:shadow-xl' 
                           : 'bg-gray-600 text-gray-400 cursor-not-allowed'
                         }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="text-2xl">⚡</div>
                  <div>
                    <h3 className="font-bold text-lg">Modern Çağ</h3>
                    <p className="text-sm opacity-75">
                      {isModernAgeUnlocked() 
                        ? 'Sənaye, texnologiya və elektrik' 
                        : 'Bütün çağlar və 80135 XP tələb olunur'
                      }
                    </p>
                  </div>
                </div>
                <div className={isModernAgeUnlocked() ? 'text-white' : 'text-gray-500'}>
                  {isModernAgeUnlocked() ? '➤' : '🔒'}
                </div>
              </div>
            </div>
            
            {/* Galaktik Çağ - Şərtli açıq */}
            <div 
              onClick={() => {
                if (isGalacticAgeUnlocked()) {
                  console.log('🚀 GALACTIC: Galaktik Çağa keçiş');
                  setSelectedAge('galactic');
                  setShowGameMenu(false);
                } else {
                  console.log('🚀 GALACTIC: Henüz açılmamış');
                  toast({
                    title: `Galaktik Çağ 101635 XP-də açılacaq`,
                    description: isGalacticAgeUnlocked() 
                      ? "Bütün əvvəlki çağların kartları açılmalıdır" 
                      : "Modern Çağ tamamlandıqdan sonra açılacaq",
                    variant: "destructive",
                  });
                }
              }}
              className={`w-full rounded-lg p-4 transition-all duration-300 shadow-lg
                         ${isGalacticAgeUnlocked() 
                           ? 'bg-gradient-to-r from-purple-700 to-indigo-600 hover:from-purple-600 hover:to-indigo-500 text-white cursor-pointer transform hover:scale-105 hover:shadow-xl' 
                           : 'bg-gray-600 text-gray-400 cursor-not-allowed'
                         }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="text-2xl">🚀</div>
                  <div>
                    <h3 className="font-bold text-lg">Galaktik Çağ</h3>
                    <p className="text-sm opacity-75">
                      {isGalacticAgeUnlocked() 
                        ? 'Kosmik səyahət və uzaq planetlər' 
                        : 'Bütün çağlar və 101635 XP tələb olunur'
                      }
                    </p>
                  </div>
                </div>
                <div className={isGalacticAgeUnlocked() ? 'text-white' : 'text-gray-500'}>
                  {isGalacticAgeUnlocked() ? '➤' : '🔒'}
                </div>
              </div>
            </div>
          </div>
          
          {/* Geri Dönüş - NAVIGATION FIX: Dashboard-a qaytar, login-ə deyil */}
          <div className="mt-8 text-center">
            <Button 
              variant="outline" 
              onClick={() => {
                console.log('🏠 HAMBURGER MENU: Ana səhifəyə dönülür - Kartlar bölümünə');
                // AppContext tab state-ini set et və dashboard-a qaytar
                setSelectedTab("my-flashcards");
                navigate('/dashboard');
              }}
              className="bg-slate-700 text-white border-slate-600 hover:bg-slate-600"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Ana Səhifə
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Antik Çağ Mədəniyyət Seçimi Modal - TAM EKRAN UYĞUN
  if (showAncientCivilizations && selectedAge === 'ancient') {
    return (
      <div className="h-screen w-full flex flex-col justify-center bg-gradient-to-b from-slate-900 to-slate-700 px-4 py-8">
        <div className="w-full max-w-5xl mx-auto">
          <h1 className="text-2xl md:text-3xl font-bold text-white text-center mb-6">
            🏛️ Mədəniyyət Seçin
          </h1>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
            {/* Antik Mısır */}
            <div 
              onClick={() => {
                console.log('🏺 Antik Mısır seçildi - Antik Mısır xəritə sistemini açırıq');
                setSelectedAge('egypt');
                setShowAncientCivilizations(false);
                setShowGameMenu(false);
              }}
              className="bg-gradient-to-br from-yellow-600 to-orange-700 rounded-lg p-4 md:p-5 cursor-pointer 
                         hover:from-yellow-500 hover:to-orange-600 transition-all duration-300
                         transform hover:scale-105 shadow-lg hover:shadow-xl"
            >
              <div className="text-center text-white">
                <div className="text-3xl md:text-4xl mb-3">🏺</div>
                <h3 className="font-bold text-lg md:text-xl mb-2">Antik Mısır</h3>
                <p className="text-xs md:text-sm text-yellow-100 mb-3">
                  Firavunlar, piramidalar və mumyalar
                </p>
                <div className="text-xs text-yellow-200 space-y-1">
                  <div>• Nil çiftçiliyi</div>
                  <div>• Hierogliflər</div>
                  <div>• Büyük piramidalar</div>
                </div>
              </div>
            </div>
            
            {/* Antik Roma - Kilit sistemi */}
            <div 
              onClick={() => {
                const userXp = user?.xp || 0;
                if (userXp >= 10135) {
                  console.log('🏛️ Antik Roma açılır - Roma sistemini başlatırıq');
                  setSelectedAge('rome');
                  setShowAncientCivilizations(false);
                  setShowGameMenu(false);
                } else {
                  const missingXp = 10135 - userXp;
                  alert(`Antik Roma sistemi açılması üçün ${missingXp} daha XP lazımdır! (Cəmi: 10135 XP)`);
                }
              }}
              className={`rounded-lg p-4 md:p-5 cursor-pointer transition-all duration-300
                         transform hover:scale-105 shadow-lg hover:shadow-xl relative overflow-hidden
                         ${(user?.xp || 0) >= 10135 
                           ? 'bg-gradient-to-br from-red-600 to-red-800 hover:from-red-500 hover:to-red-700' 
                           : 'bg-gradient-to-br from-gray-600 to-gray-800 hover:from-gray-500 hover:to-gray-700'}`}
            >
              {/* Kilit overlay - XP kifayət etmirsə */}
              {(user?.xp || 0) < 10135 && (
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-10">
                  <div className="text-center text-white">
                    <Lock className="w-8 h-8 mx-auto mb-2" />
                    <div className="text-sm font-bold">10135 XP</div>
                    <div className="text-xs">Lazımdır</div>
                  </div>
                </div>
              )}
              
              <div className="text-center text-white">
                <div className="text-3xl md:text-4xl mb-3">🏛️</div>
                <h3 className="font-bold text-lg md:text-xl mb-2">Antik Roma</h3>
                <p className="text-xs md:text-sm text-red-100 mb-3">
                  Legionlar, qanunlar və imperatorluq
                </p>
                <div className="text-xs text-red-200 space-y-1">
                  <div>• Güclü ordu</div>
                  <div>• Roma hüququ</div>
                  <div>• Kolosseum</div>
                </div>
              </div>
            </div>
            
            {/* Antik Çin - Kilit sistemi */}
            <div 
              onClick={() => {
                const userXp = user?.xp || 0;
                if (userXp >= 19135) {
                  console.log('🏮 Antik Çin açılır - Çin sistemini başlatırıq');
                  setSelectedAge('china');
                  setShowAncientCivilizations(false);
                  setShowGameMenu(false);
                } else {
                  const missingXp = 19135 - userXp;
                  alert(`Antik Çin sistemi açılması üçün ${missingXp} daha XP lazımdır! (Cəmi: 19135 XP)`);
                }
              }}
              className={`rounded-lg p-4 md:p-5 cursor-pointer transition-all duration-300
                         transform hover:scale-105 shadow-lg hover:shadow-xl relative overflow-hidden
                         ${(user?.xp || 0) >= 19135 
                           ? 'bg-gradient-to-br from-purple-600 to-purple-800 hover:from-purple-500 hover:to-purple-700' 
                           : 'bg-gradient-to-br from-gray-600 to-gray-800 hover:from-gray-500 hover:to-gray-700'}`}
            >
              {/* Kilit overlay - XP kifayət etmirsə */}
              {(user?.xp || 0) < 19135 && (
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-10">
                  <div className="text-center text-white">
                    <Lock className="w-8 h-8 mx-auto mb-2" />
                    <div className="text-sm font-bold">19135 XP</div>
                    <div className="text-xs">Lazımdır</div>
                  </div>
                </div>
              )}
              
              <div className="text-center text-white">
                <div className="text-3xl md:text-4xl mb-3">🏮</div>
                <h3 className="font-bold text-lg md:text-xl mb-2">Antik Çin</h3>
                <p className="text-xs md:text-sm text-purple-100 mb-3">
                  Filosofiya, icadlar və böyük divar
                </p>
                <div className="text-xs text-purple-200 space-y-1">
                  <div>• Konfutsi fəlsəfəsi</div>
                  <div>• Kağız və barıt</div>
                  <div>• Böyük Çin Divarı</div>
                </div>
                {/* XP göstəricisi */}
                {(user?.xp || 0) >= 19135 && (
                  <div className="absolute -top-2 -right-2 bg-green-500 text-white text-xs font-bold px-2 py-1 rounded-full border-2 border-white shadow-lg">
                    ✓ Açıq
                  </div>
                )}
              </div>
            </div>
          </div>
          
          {/* Geri Dönüş */}
          <div className="mt-6 text-center">
            <Button 
              variant="outline" 
              onClick={() => {
                setShowAncientCivilizations(false);
                setSelectedAge(null);
                setShowGameMenu(true);
              }}
              className="bg-slate-700 text-white border-slate-600 hover:bg-slate-600"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Geri
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Orta Çağ Mədəniyyət Seçimi Modal - Şərq və Qərb
  if (showMiddleCivilizations && selectedAge === 'middle') {
    return (
      <div className="h-screen w-full flex flex-col justify-center bg-gradient-to-b from-slate-900 to-slate-700 px-4 py-8">
        <div className="w-full max-w-4xl mx-auto">
          <h1 className="text-2xl md:text-3xl font-bold text-white text-center mb-6">
            🏰 Orta Çağ Mədəniyyəti Seçin
          </h1>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Şərq - Sarımtıl rəng */}
            <div 
              onClick={() => {
                console.log('🌅 Orta Çağ Şərq seçildi - Şərq sistemini açırıq');
                setSelectedAge('middle-east');
                setShowMiddleCivilizations(false);
                setShowGameMenu(false);
              }}
              className="bg-gradient-to-br from-yellow-600 to-amber-700 rounded-lg p-6 cursor-pointer 
                         hover:from-yellow-500 hover:to-amber-600 transition-all duration-300
                         transform hover:scale-105 shadow-lg hover:shadow-xl"
            >
              <div className="text-center text-white">
                <div className="text-4xl mb-4">🌅</div>
                <h3 className="font-bold text-xl mb-3">Orta Çağ Şərq</h3>
                <p className="text-sm text-yellow-100 mb-4">
                  İslam mədəniyyəti, elmlər və fəlsəfə
                </p>
                <div className="text-xs text-yellow-200 space-y-1">
                  <div>• İslam elmləri</div>
                  <div>• Tərcümə hərəkatı</div>
                  <div>• Şərq filosofiyası</div>
                  <div>• Memarlıq sənəti</div>
                </div>
              </div>
            </div>
            
            {/* Qərb - Kilit sistemi */}
            <div 
              onClick={() => {
                if (isMiddleWestUnlocked()) {
                  console.log('⚔️ Orta Çağ Qərb seçildi - Qərb sistemini açırıq');
                  setSelectedAge('middle-west');
                  setShowMiddleCivilizations(false);
                  setShowGameMenu(false);
                } else {
                  const currentXP = user?.xp || 0;
                  const missingXP = 44635 - currentXP;
                  alert(`Orta Çağ Qərb açılması üçün ${missingXP} daha XP və bütün Orta Çağ Şərq kartları lazımdır! (Cəmi: 44635 XP)`);
                }
              }}
              className={`rounded-lg p-6 cursor-pointer transition-all duration-300
                         transform hover:scale-105 shadow-lg hover:shadow-xl relative overflow-hidden
                         ${isMiddleWestUnlocked() 
                           ? 'bg-gradient-to-br from-blue-600 to-indigo-700 hover:from-blue-500 hover:to-indigo-600' 
                           : 'bg-gradient-to-br from-gray-600 to-gray-800 hover:from-gray-500 hover:to-gray-700'}`}
            >
              {/* Kilit overlay - Şərt yerinə yetirilmirsə */}
              {!isMiddleWestUnlocked() && (
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-10">
                  <div className="text-center text-white">
                    <Lock className="w-8 h-8 mx-auto mb-2" />
                    <div className="text-sm font-bold">44635 XP</div>
                    <div className="text-xs">+ Şərq kartları</div>
                  </div>
                </div>
              )}
              
              <div className="text-center text-white">
                <div className="text-4xl mb-4">⚔️</div>
                <h3 className="font-bold text-xl mb-3">Orta Çağ Qərb</h3>
                <p className="text-sm text-blue-100 mb-4">
                  Cəngavərlər, kilsə və feodalizm
                </p>
                <div className="text-xs text-blue-200 space-y-1">
                  <div>• Cəngavər sistemi</div>
                  <div>• Gotik memarlıq</div>
                  <div>• Xristian kilsəsi</div>
                  <div>• Feodal sistem</div>
                </div>
              </div>
            </div>
          </div>
          
          {/* Geri Dönüş */}
          <div className="mt-6 text-center">
            <Button 
              variant="outline" 
              onClick={() => {
                setShowMiddleCivilizations(false);
                setSelectedAge(null);
                setShowGameMenu(true);
              }}
              className="bg-slate-700 text-white border-slate-600 hover:bg-slate-600"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Geri
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Antik Mısır seçildiyi zaman - İlkel Çağ ilə eyni struktur
  if (selectedAge === 'egypt' && !showGameMenu) {
    return (
      <div className="h-screen relative overflow-hidden w-full max-w-full mobile-no-horizontal-scroll">
        {/* Fixed Header with Progress - İlkel Çağ kimi */}
        <div className="absolute top-0 left-0 right-0 z-30 h-16">
          <div className="flex items-center justify-between px-2 py-2 h-full">
            {/* Back Button - Antik çağ menyusuna dön */}
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => {
                console.log('🏛️ ANTIK ÇAĞ MENYUSUNA DÖNÜŞ - Oyun menyusuna dönülür');
                setSelectedAge(null);
                setShowAncientCivilizations(false);
                setShowGameMenu(true);
              }}
              className="bg-amber-800/80 text-amber-100 border-amber-600 hover:bg-amber-700/80 p-2"
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>

            {/* XP and Coins Display - İkili XP Sistemi */}
            <div className="flex items-center space-x-2">
              {/* Ümumi XP (Heç vaxt sıfırlanmır) */}
              <div className="flex items-center space-x-1">
                <span className="text-purple-400 text-base">⭐</span>
                <span className="text-amber-100 font-bold text-xs">
                  {isRefreshing ? '...' : getTotalUserXp()}
                </span>
              </div>
              {/* Coins */}
              <div className="flex items-center space-x-1 mr-4">
                <Coins className={`w-3 h-3 text-yellow-400 ${isRefreshing ? 'animate-spin' : ''}`} />
                <span className="text-amber-100 font-bold text-xs">
                  {isRefreshing ? '...' : (user?.coins || 0)}
                </span>
              </div>
            </div>

            {/* Current Age Title and Progress - Antik Mısır progress dinamik */}
            <div className="flex items-center space-x-2">
              <h1 className="text-amber-100 font-bold text-xs whitespace-nowrap">
                Antik Mısır
              </h1>
              <div className="flex items-center space-x-1">
                <span className="text-amber-100 font-bold text-xs">
                  {(() => {
                    // Antik Mısır kartlarının XP-sini hesabla
                    const egyptFeatures = ANCIENT_EGYPT_SECTIONS.flatMap(section => section.features.map(f => f.id));
                    const egyptUnlockedFeatures = userUnlockedFeatures.filter(uf => egyptFeatures.includes(uf.featureId));
                    const currentEgyptXp = egyptUnlockedFeatures.reduce((sum, uf) => sum + (uf.xpReward || 0), 0);
                    const targetXp = 6500; // Antik Mısır hedef XP (düzəldildi)
                    return `${currentEgyptXp}/${targetXp}`;
                  })()}
                </span>
                <div className="w-12 bg-stone-700/60 rounded-full h-1.5">
                  <div 
                    className="bg-gradient-to-r from-amber-700 to-yellow-600 h-1.5 rounded-full transition-all duration-700"
                    style={{ 
                      width: `${(() => {
                        const egyptFeatures = ANCIENT_EGYPT_SECTIONS.flatMap(section => section.features.map(f => f.id));
                        const egyptUnlockedFeatures = userUnlockedFeatures.filter(uf => egyptFeatures.includes(uf.featureId));
                        const currentEgyptXp = egyptUnlockedFeatures.reduce((sum, uf) => sum + (uf.xpReward || 0), 0);
                        const targetXp = 6500;
                        return Math.min(100, (currentEgyptXp / targetXp) * 100);
                      })()}%` 
                    }}
                  ></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Scrollable Map Container - İlkel Çağ kimi */}
        <div 
          className="h-full overflow-y-auto overflow-x-hidden w-full mobile-no-horizontal-scroll city-page-container"
          style={{ 
            scrollbarWidth: 'none',
            msOverflowStyle: 'none',
            touchAction: 'pan-y',
            overscrollBehavior: 'contain'
          }}
        >
          {ANCIENT_EGYPT_SECTIONS.map((section, sectionIndex) => {
            // Statik stil - Antik Mısır sarı tonlar
            const sectionStyle = {
              bgColor: 'from-yellow-600 via-amber-500 to-orange-400',
              textColor: 'text-yellow-100'
            };
            
            return (
            <div
              key={section.id}
              className={`relative h-screen w-full max-w-full bg-gradient-to-b ${sectionStyle.bgColor} ${sectionStyle.textColor}`}
              style={{
                // Egypt səhifələri üçün arxa plan şəkilləri
                ...(section.id === 'egypt-1' && {
                  backgroundImage: `url(${egyptBackground})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  backgroundRepeat: 'no-repeat'
                }),
                ...(section.id === 'egypt-2' && {
                  backgroundImage: `url(${egypt2Background})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  backgroundRepeat: 'no-repeat'
                }),
                ...(section.id === 'egypt-3' && {
                  backgroundImage: `url(${egypt3Background})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  backgroundRepeat: 'no-repeat'
                }),
                ...(section.id === 'egypt-4' && {
                  backgroundImage: `url(${egypt4Background})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  backgroundRepeat: 'no-repeat'
                }),
                ...(section.id === 'egypt-5' && {
                  backgroundImage: `url(${egypt5Background})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  backgroundRepeat: 'no-repeat'
                }),
                ...(section.id === 'rome-1' && {
                  backgroundImage: `url(${romeBackground})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  backgroundRepeat: 'no-repeat'
                }),
                ...(section.id === 'rome-2' && {
                  backgroundImage: `url(${rome2Background})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  backgroundRepeat: 'no-repeat'
                }),
                ...(section.id === 'rome-3' && {
                  backgroundImage: `url(${rome3Background})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  backgroundRepeat: 'no-repeat'
                })
              }}
            >
              {/* Section Title - Hidden for cleaner look */}
              <div className="absolute top-8 left-1/2 transform -translate-x-1/2 text-center z-20 opacity-0">
                <h2 className="text-4xl font-bold font-serif mb-2">{section.title}</h2>
                <div className="w-32 h-1 bg-current opacity-50 mx-auto"></div>
              </div>

              {/* Feature Map Area */}
              <div className="relative w-full max-w-full h-full min-h-screen p-8 pt-24 overflow-hidden">
                
                {/* Feature Roads/Paths System - Kavisli xətlər və taş yollar */}
                <svg 
                  className="absolute inset-0 w-full h-full pointer-events-none z-5" 
                  viewBox="0 0 100 100" 
                  preserveAspectRatio="none"
                  style={{ 
                    width: '100%', 
                    height: '100%',
                    left: 0,
                    top: 0
                  }}
                >
                  {/* Sequential Connecting Roads */}
                  {section.features.map((feature, index) => {
                    if (index === 0) return null;
                    
                    const prevFeature = section.features[index - 1];
                    const isUnlocked = userUnlockedFeatures.some(uf => uf.featureId === feature.id);
                    const isPrevUnlocked = userUnlockedFeatures.some(uf => uf.featureId === prevFeature.id);
                    
                    if (section.id === 'egypt-1') {
                      // Kartların mərkəz koordinatları - transform-translate məsafəsini düzəldirəm
                      const x1 = prevFeature.position.x;
                      const y1 = prevFeature.position.y;
                      const x2 = feature.position.x;
                      const y2 = feature.position.y;
                      
                      const dx = x2 - x1;
                      const dy = y2 - y1;
                      const distance = Math.sqrt(dx * dx + dy * dy);
                      
                      // Kavisli xət üçün kontrol nöqtələri
                      const midX = (x1 + x2) / 2;
                      const midY = (y1 + y2) / 2;
                      
                      // Kavis gücü və yönü
                      const angle = Math.atan2(dy, dx);
                      const perpAngle = angle + Math.PI / 2;
                      const curveStrength = distance * 0.3; // Daha belirgin kavis
                      
                      // Alternativ kavis yönləri (daha dramatik)
                      const curveDirection = index % 2 === 0 ? 1 : -1;
                      const controlX = midX + Math.cos(perpAngle) * curveStrength * curveDirection;
                      const controlY = midY + Math.sin(perpAngle) * curveStrength * curveDirection;
                      
                      // Xət rəngi - əvvəlki kart açıbsa ağ, bağlıysa sarı
                      const strokeColor = isPrevUnlocked ? "#FFFFFF" : "#FFD700";
                      
                      return (
                        <g key={`curved-path-${feature.id}`}>
                          <path
                            d={`M ${x1} ${y1} Q ${controlX} ${controlY} ${x2} ${y2}`}
                            stroke={strokeColor}
                            strokeWidth="6"
                            fill="none"
                            className="transition-all duration-1000 ease-in-out"
                            opacity="0.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            vectorEffect="non-scaling-stroke"
                          />
                        </g>
                      );
                    }
                    
                    // Digər səhifələr üçün dikdörtgen taş sistemi
                    const dx = feature.position.x - prevFeature.position.x;
                    const dy = feature.position.y - prevFeature.position.y;
                    const distance = Math.sqrt(dx * dx + dy * dy);
                    const numBricks = Math.max(2, Math.floor(distance / 8));
                    
                    const bricks = [];
                    for (let i = 2; i < numBricks - 1; i++) {
                      const t = i / numBricks;
                      const x = prevFeature.position.x + dx * t;
                      const y = prevFeature.position.y + dy * t;
                      
                      const offsetX = (i % 2 === 0 ? -0.3 : 0.3);
                      const offsetY = 0;
                      
                      bricks.push(
                        <rect
                          key={`brick-${feature.id}-${i}`}
                          x={`${x + offsetX - 1.0}%`}
                          y={`${y + offsetY - 0.4}%`}
                          width="2.0%"
                          height="0.8%"
                          fill="#FFFFFF"
                          stroke="#D0D0D0"
                          strokeWidth="1"
                          rx="0"
                          ry="0"
                          className="transition-all duration-1000 ease-in-out"
                          opacity="1"
                        />
                      );
                    }
                    
                    // Bütün səhifələr üçün kavisli xət sistemi (birinci səhifə istisna)
                    if (section.id !== 'egypt-1') {
                      // Kartların mərkəz koordinatları
                      const x1 = prevFeature.position.x;
                      const y1 = prevFeature.position.y;
                      const x2 = feature.position.x;
                      const y2 = feature.position.y;
                      
                      const dx = x2 - x1;
                      const dy = y2 - y1;
                      const distance = Math.sqrt(dx * dx + dy * dy);
                      
                      // Kavisli xət üçün kontrol nöqtələri
                      const midX = (x1 + x2) / 2;
                      const midY = (y1 + y2) / 2;
                      
                      // Kavis gücü və yönü
                      const angle = Math.atan2(dy, dx);
                      const perpAngle = angle + Math.PI / 2;
                      const curveStrength = distance * 0.3; // Daha belirgin kavis
                      
                      // Alternativ kavis yönləri (daha dramatik)
                      const curveDirection = index % 2 === 0 ? 1 : -1;
                      const controlX = midX + Math.cos(perpAngle) * curveStrength * curveDirection;
                      const controlY = midY + Math.sin(perpAngle) * curveStrength * curveDirection;
                      
                      // Xət rəngi - əvvəlki kart açıbsa ağ, bağlıysa sarı  
                      const strokeColor = isPrevUnlocked ? "#FFFFFF" : "#FFD700";
                      
                      return (
                        <g key={`curved-path-${feature.id}`}>
                          <path
                            d={`M ${x1} ${y1} Q ${controlX} ${controlY} ${x2} ${y2}`}
                            stroke={strokeColor}
                            strokeWidth="6"
                            fill="none"
                            className="transition-all duration-1000 ease-in-out"
                            opacity="0.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            vectorEffect="non-scaling-stroke"
                          />
                        </g>
                      );
                    }
                    
                    return bricks;
                  })}
                </svg>

                {/* Feature Cards - İlkel Çağ sistemi kimi */}
                {section.features.map((feature, index) => {
                  // SAFETY CHECK: Position undefined olduğu halda default position ver
                  if (!feature.position || typeof feature.position.x === 'undefined' || typeof feature.position.y === 'undefined') {
                    console.warn(`⚠️ Feature ${feature.id} has missing position data - skipping render`);
                    return null;
                  }
                  
                  const IconComponent = feature.icon;
                  // Antik Mısır kilit sistemi - İlkel Çağ kimi
                  const isUnlocked = userUnlockedFeatures.some(uf => uf.featureId === feature.id);
                  const isNextUnlockable = canUnlockFeature(feature.id) && !isUnlocked;
                  
                  return (
                    <div
                      key={feature.id}
                      onClick={() => {
                        console.log('🏺 Antik Mısır kart tıklama:', {
                          featureId: feature.id,
                          sectionId: section.id,
                          isUnlocked,
                          isNextUnlockable,
                          canClick: isUnlocked || isNextUnlockable
                        });
                        
                        if (isUnlocked || isNextUnlockable) {
                          handleFeatureClick(feature, section.id);
                        }
                      }}
                      className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-all duration-500 hover:scale-110"
                      style={{ 
                        left: `${feature.position.x}%`, 
                        top: `${feature.position.y}%`,
                        zIndex: isNextUnlockable ? 20 : 10
                      }}
                    >
                      <div
                        className={`
                          relative rounded-lg border-2 transition-all duration-500 transform
                          ${isNextUnlockable 
                            ? 'w-24 h-16 bg-gradient-to-br from-yellow-600 via-amber-500 to-orange-400 border-amber-300 shadow-lg shadow-amber-400/50 scale-[1.35]'
                            : isUnlocked
                            ? 'w-20 h-14 bg-gradient-to-br from-yellow-600 via-amber-500 to-orange-400 border-amber-300 shadow-lg shadow-amber-500/50'
                            : 'w-20 h-14 bg-gradient-to-br from-gray-500 via-gray-600 to-gray-700 border-gray-500 hover:border-gray-400'
                          }
                          shadow-inner
                        `}
                      >
                        {/* Egyptian Stone Texture Overlay */}
                        <div className="absolute inset-0 rounded-lg opacity-30 bg-gradient-to-br from-transparent via-amber-400/20 to-orange-800/40"></div>
                        
                        {/* Lock Overlay for Locked Cards - İlkel Çağ sistemi kimi */}
                        {!isUnlocked && !isNextUnlockable && (
                          <div className="absolute inset-0 rounded-lg flex items-center justify-center">
                            <div className="relative">
                              {/* Zincir Tasarımı - Çarpı Şekli */}
                              <div className="absolute inset-0 w-16 h-16 flex items-center justify-center">
                                {/* Dikey Zincir */}
                                <div className="absolute w-1 h-12 bg-gradient-to-b from-gray-400 to-gray-600 rounded-full shadow-sm"></div>
                                {/* Yatay Zincir */}
                                <div className="absolute h-1 w-12 bg-gradient-to-r from-gray-400 to-gray-600 rounded-full shadow-sm"></div>
                                {/* Zincir Halkaları */}
                                <div className="absolute -top-2 w-3 h-3 border-2 border-gray-500 rounded-full bg-gray-600"></div>
                                <div className="absolute -bottom-2 w-3 h-3 border-2 border-gray-500 rounded-full bg-gray-600"></div>
                                <div className="absolute -left-2 w-3 h-3 border-2 border-gray-500 rounded-full bg-gray-600"></div>
                                <div className="absolute -right-2 w-3 h-3 border-2 border-gray-500 rounded-full bg-gray-600"></div>
                              </div>
                              
                              {/* Ortada Ana Kilit */}
                              <div className="relative z-10 bg-gray-700 p-1 rounded-lg shadow-2xl">
                                {/* Kilit Gövdesi */}
                                <div className="w-8 h-6 bg-gradient-to-b from-gray-500 to-gray-700 rounded-sm border-2 border-gray-400 shadow-lg">
                                  <div className="w-full h-full bg-gradient-to-b from-gray-600 to-gray-800 rounded-sm"></div>
                                </div>
                                {/* Kilit Halka */}
                                <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 w-4 h-4 border-2 border-gray-400 rounded-full bg-transparent shadow-md"></div>
                                {/* Kilit Deliği */}
                                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-1 h-3 bg-gray-900 rounded-full"></div>
                                {/* Kilit Parlaklığı */}
                                <div className="absolute top-0 left-0 w-2 h-2 bg-gray-300 rounded-full opacity-60"></div>
                              </div>
                            </div>
                          </div>
                        )}
                        
                        {/* Next Unlockable Card Lock System - İLKEL ÇAĞ ilə EYNI */}
                        {!isUnlocked && isNextUnlockable && (
                          <div className="absolute inset-0 rounded-lg flex items-center justify-center">
                            <div className="relative">
                              {/* Zincir Tasarımı - Çarpı Şekli - İlkel Çağ stili */}
                              <div className="absolute inset-0 w-16 h-16 flex items-center justify-center">
                                {/* Dikey Zincir - Sarı/Amber tonlar */}
                                <div className="absolute w-1 h-12 bg-gradient-to-b from-yellow-400 to-amber-600 rounded-full shadow-sm"></div>
                                {/* Yatay Zincir - Sarı/Amber tonlar */}
                                <div className="absolute h-1 w-12 bg-gradient-to-r from-yellow-400 to-amber-600 rounded-full shadow-sm"></div>
                                {/* Zincir Halkaları - Sarı tonlar */}
                                <div className="absolute -top-2 w-3 h-3 border-2 border-yellow-500 rounded-full bg-amber-600"></div>
                                <div className="absolute -bottom-2 w-3 h-3 border-2 border-yellow-500 rounded-full bg-amber-600"></div>
                                <div className="absolute -left-2 w-3 h-3 border-2 border-yellow-500 rounded-full bg-amber-600"></div>
                                <div className="absolute -right-2 w-3 h-3 border-2 border-yellow-500 rounded-full bg-amber-600"></div>
                              </div>
                              
                              {/* Ortada Ana Kilit - Sarı tema */}
                              <div className="relative z-10 bg-amber-700 p-1 rounded-lg shadow-2xl">
                                {/* Kilit Gövdesi */}
                                <div className="w-8 h-6 bg-gradient-to-b from-yellow-500 to-amber-700 rounded-sm border-2 border-yellow-400 shadow-lg">
                                  <div className="w-full h-full bg-gradient-to-b from-yellow-600 to-amber-800 rounded-sm"></div>
                                </div>
                                {/* Kilit Halka */}
                                <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 w-4 h-4 border-2 border-yellow-400 rounded-full bg-transparent shadow-md"></div>
                                {/* Kilit Deliği */}
                                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-1 h-3 bg-amber-900 rounded-full"></div>
                                {/* Kilit Parlaklığı */}
                                <div className="absolute top-0 left-0 w-2 h-2 bg-yellow-300 rounded-full opacity-80"></div>
                              </div>
                            </div>
                          </div>
                        )}
                        
                        <div className="relative flex flex-col items-center justify-center h-full p-2 text-center">
                          <IconComponent className={`w-5 h-5 ${isUnlocked || isNextUnlockable ? 'text-yellow-100 drop-shadow-lg' : 'text-stone-400'}`} />
                        </div>

                        {/* Egyptian Card Glow Effect for Unlocked/Unlockable */}
                        {(isUnlocked || isNextUnlockable) && (
                          <>
                            <div className="absolute inset-0 rounded-lg bg-gradient-to-r from-yellow-500/20 via-orange-500/20 to-amber-500/20 animate-pulse"></div>
                            {isUnlocked && (
                              <div className="absolute -top-1 -right-1 w-5 h-5 bg-green-500 rounded-full flex items-center justify-center border-2 border-amber-200 shadow-lg">
                                <span className="text-white text-xs font-bold">✓</span>
                              </div>
                            )}
                          </>
                        )}

                        {/* XP Badge for Egyptian Unlocked Features - Sol üst köşə, İlkel Çağ kimi, + ilə */}
                        {(() => {
                          const userFeature = userUnlockedFeatures?.find(uf => uf.featureId === feature.id);
                          return userFeature && userFeature.xpReward ? (
                            <div className="absolute -top-1 -left-1 z-30">
                              <div className="bg-purple-600 text-white px-1.5 py-0.5 rounded-md text-xs font-bold shadow-lg border border-purple-400">
                                +{userFeature.xpReward}
                              </div>
                            </div>
                          ) : null;
                        })()}
                      </div>

                      {/* Feature Name Tooltip */}
                      <div className={`
                        absolute top-full mt-2 left-1/2 transform -translate-x-1/2 px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-all duration-500
                        ${isUnlocked || isNextUnlockable ? 'bg-amber-600 text-white' : 'bg-stone-700 text-stone-300'}
                        ${isNextUnlockable ? 'scale-[1.2]' : 'scale-100'}
                      `}>
                        {feature.name}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
          })}
        </div>
        
        {/* ANTIK MISIR MODALI - ANCIENT_EGYPT_SECTIONS loop-unun sonunda */}
        {(() => {
          const shouldOpenEgyptModal = isModalOpen && selectedSection?.startsWith('egypt-');
          console.log('🏺 EGYPT MODAL RENDER CHECK:', { 
            isModalOpen, 
            selectedSection, 
            shouldOpenEgyptModal,
            selectedFeature: selectedFeature?.name 
          });
          return shouldOpenEgyptModal;
        })()}
        <Dialog open={isModalOpen && selectedSection?.startsWith('egypt-')} onOpenChange={setIsModalOpen}>
          <DialogContent className="max-w-2xl w-full overflow-hidden p-0 bg-amber-900 border-yellow-600">
            <DialogHeader className="hidden">
              <DialogTitle>{selectedFeature?.name}</DialogTitle>
            </DialogHeader>
            {selectedFeature && selectedSection?.startsWith('egypt-') && (
              <div className="flex flex-row h-96">
                {/* Sol Kısım - Sarı 3D Visual */}
                <div className="w-1/2 flex items-center justify-center bg-gradient-to-br from-yellow-200 via-amber-300 to-orange-400">
                  <div className="relative w-32 h-32 transform-gpu">
                    {/* Ana 3D Card Visual */}
                    <div className="relative w-full h-full rounded-lg shadow-2xl transform rotate-3 hover:rotate-0 transition-transform duration-500 bg-gradient-to-br from-yellow-400 to-amber-600">
                      {/* 3D Depth Layers */}
                      <div className="absolute inset-0 bg-gradient-to-r from-yellow-300/30 to-transparent rounded-lg"></div>
                      <div className="absolute inset-0 bg-gradient-to-b from-white/20 to-black/30 rounded-lg"></div>
                      
                      {/* Sarı Texture */}
                      <div className="absolute inset-1 rounded-md opacity-90 bg-gradient-to-br from-yellow-300 to-orange-700"
                           style={{
                             backgroundImage: `
                               radial-gradient(circle at 20% 20%, rgba(255,255,255,0.3) 1px, transparent 1px),
                               radial-gradient(circle at 80% 80%, rgba(0,0,0,0.3) 1px, transparent 1px),
                               linear-gradient(45deg, rgba(0,0,0,0.1) 25%, transparent 25%),
                               linear-gradient(-45deg, rgba(0,0,0,0.1) 25%, transparent 25%)
                             `,
                             backgroundSize: '6px 6px, 8px 8px, 4px 4px, 4px 4px'
                           }}>
                      </div>
                      
                      {/* Center Icon */}
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="relative">
                          <selectedFeature.icon className="w-14 h-14 drop-shadow-2xl filter brightness-110 text-yellow-100 opacity-100" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Sağ Kısım - Antik Mısır Information */}
                <div className="w-1/2 p-6 space-y-4 flex flex-col justify-center bg-amber-900">
                  {/* Card Name */}
                  <h3 className="text-2xl font-bold text-center font-serif text-amber-200">
                    {selectedFeature.name}
                  </h3>
                  
                  {/* Description */}
                  <p className="text-center leading-tight px-3 py-1 text-amber-100" style={{ fontSize: '9px', lineHeight: '1.2' }}>
                    {selectedFeature.description}
                  </p>

                  {/* Cost and XP Reward */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-center space-x-2 text-lg font-bold rounded-lg p-3 bg-amber-800">
                      <Coins className="w-5 h-5 text-amber-400" />
                      <span className="text-amber-300">{selectedFeature.cost}</span>
                      <span className="text-sm text-amber-400">coin</span>
                    </div>

                    <div className="flex items-center justify-center space-x-2 text-lg font-bold rounded-lg p-3 bg-purple-900">
                      <Star className="w-5 h-5 text-purple-400" />
                      <span className="text-purple-300">
                        +{selectedFeature.cost}
                      </span>
                      <span className="text-sm text-purple-400">XP</span>
                    </div>
                  </div>

                  {/* Action Button - Antik Mısır İlkel Çağ kimi dəqiq dizayn */}
                  {(() => {
                    const userFeature = userUnlockedFeatures?.find(uf => uf.featureId === selectedFeature.id);
                    const isAlreadyUnlocked = userFeature && userFeature.xpReward;
                    
                    if (isAlreadyUnlocked) {
                      return (
                        <div className="text-center space-y-2">
                          <div className="flex items-center justify-center space-x-2 text-green-400">
                            <Star className="w-5 h-5" />
                            <span className="font-bold">Kart Açıldı!</span>
                          </div>
                          <p className="text-amber-400 text-sm">
                            Bu kartın faydalarından artıq yararlanırsınız
                          </p>
                        </div>
                      );
                    }
                    
                    return (
                      <>
                        <Button 
                          onClick={handleUnlockFeature}
                          disabled={isUnlocking || !user || (selectedFeature.cost > 0 && user.coins < selectedFeature.cost)}
                          className="w-full bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white font-bold py-3 rounded-lg shadow-lg transform transition hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {isUnlocking ? (
                            <>
                              <div className="w-4 h-4 mr-2 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                              Açılıyor...
                            </>
                          ) : (
                            <>
                              <Star className="w-4 h-4 mr-2" />
                              Kartı Aç
                            </>
                          )}
                        </Button>
                        
                        <div className="text-center text-xs text-amber-400">
                          Mevcut bakiye: <span className="text-yellow-400 font-bold">{user?.coins || 0}</span> coin
                        </div>
                      </>
                    );
                  })()}
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

      </div>
    );
  }

  // Antik Roma seçildiyi zaman - Antik Mısır kimi sistem
  if (selectedAge === 'rome' && !showGameMenu) {
    return (
      <div className="h-screen relative overflow-hidden w-full max-w-full mobile-no-horizontal-scroll">
        {/* Fixed Header with Progress - Roma Temaları */}
        <div className="absolute top-0 left-0 right-0 z-30 h-16">
          <div className="flex items-center justify-between px-2 py-2 h-full">
            {/* Back Button - Antik çağ menyusuna dön */}
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => {
                console.log('🏛️ ANTIK ÇAĞ MENYUSUNA DÖNÜŞ - Oyun menyusuna dönülür');
                setSelectedAge(null);
                setShowAncientCivilizations(false);
                setShowGameMenu(true);
              }}
              className="bg-red-800/80 text-red-100 border-red-600 hover:bg-red-700/80 p-2"
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>

            {/* XP and Coins Display - İkili XP Sistemi */}
            <div className="flex items-center space-x-2">
              {/* Ümumi XP (Heç vaxt sıfırlanmır) */}
              <div className="flex items-center space-x-1">
                <span className="text-purple-400 text-base">⭐</span>
                <span className="text-red-100 font-bold text-xs">
                  {isRefreshing ? '...' : getTotalUserXp()}
                </span>
              </div>
              {/* Coins */}
              <div className="flex items-center space-x-1 mr-4">
                <Coins className={`w-3 h-3 text-yellow-400 ${isRefreshing ? 'animate-spin' : ''}`} />
                <span className="text-red-100 font-bold text-xs">
                  {isRefreshing ? '...' : (user?.coins || 0)}
                </span>
              </div>
            </div>

            {/* Current Age Title and Progress - Antik Roma progress dinamik */}
            <div className="flex items-center space-x-2">
              <h1 className="text-red-100 font-bold text-xs whitespace-nowrap">
                Antik Roma
              </h1>
              <div className="flex items-center space-x-1">
                <span className="text-red-100 font-bold text-xs">
                  {(() => {
                    // Antik Roma kartlarının XP-sini hesabla
                    const romeFeatures = ANCIENT_ROME_SECTIONS.flatMap(section => section.features.map(f => f.id));
                    const romeUnlockedFeatures = userUnlockedFeatures.filter(uf => romeFeatures.includes(uf.featureId));
                    const currentRomeXp = romeUnlockedFeatures.reduce((sum, uf) => sum + (uf.xpReward || 0), 0);
                    const targetXp = 9000; // Antik Roma hedef XP (320+340+360+380+400)*5 = 9000
                    return `${currentRomeXp}/${targetXp}`;
                  })()}
                </span>
                <div className="w-12 bg-stone-700/60 rounded-full h-1.5">
                  <div 
                    className="bg-gradient-to-r from-red-700 to-rose-600 h-1.5 rounded-full transition-all duration-700"
                    style={{ 
                      width: `${(() => {
                        const romeFeatures = ANCIENT_ROME_SECTIONS.flatMap(section => section.features.map(f => f.id));
                        const romeUnlockedFeatures = userUnlockedFeatures.filter(uf => romeFeatures.includes(uf.featureId));
                        const currentRomeXp = romeUnlockedFeatures.reduce((sum, uf) => sum + (uf.xpReward || 0), 0);
                        const targetXp = 9000;
                        return Math.min(100, (currentRomeXp / targetXp) * 100);
                      })()}%` 
                    }}
                  ></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Scrollable Map Container - Roma Mapa Sistemləri */}
        <div 
          className="h-full overflow-y-auto overflow-x-hidden w-full mobile-no-horizontal-scroll city-page-container"
          style={{ 
            scrollbarWidth: 'none',
            msOverflowStyle: 'none',
            touchAction: 'pan-y',
            overscrollBehavior: 'contain'
          }}
        >
          {ANCIENT_ROME_SECTIONS.map((section, sectionIndex) => {
            // Statik stil - Antik Roma qırmızı tonlar
            const sectionStyle = {
              bgColor: 'from-red-600 via-rose-500 to-pink-600',
              textColor: 'text-red-100'
            };
            
            return (
            <div
              key={section.id}
              className={`relative h-screen w-full max-w-full bg-gradient-to-b ${sectionStyle.bgColor} ${sectionStyle.textColor}`}
              style={{
                // Roma-1 səhifəsi üçün romeBackground əlavə et
                ...(section.id === 'rome-1' && {
                  backgroundImage: `url(${romeBackground})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  backgroundRepeat: 'no-repeat'
                }),
                // Roma-2 səhifəsi üçün rome2Background əlavə et
                ...(section.id === 'rome-2' && {
                  backgroundImage: `url(${rome2Background})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  backgroundRepeat: 'no-repeat'
                }),
                // Roma-3 səhifəsi üçün rome3Background əlavə et
                ...(section.id === 'rome-3' && {
                  backgroundImage: `url(${rome3Background})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  backgroundRepeat: 'no-repeat'
                }),
                // Roma-4 səhifəsi üçün rome4Background əlavə et
                ...(section.id === 'rome-4' && {
                  backgroundImage: `url(${rome4Background})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  backgroundRepeat: 'no-repeat'
                }),
                // Roma-5 səhifəsi üçün rome5Background əlavə et
                ...(section.id === 'rome-5' && {
                  backgroundImage: `url(${rome5Background})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  backgroundRepeat: 'no-repeat'
                }),
                // Digər Roma səhifələri üçün sadəcə gradient
                ...((section.id !== 'rome-1' && section.id !== 'rome-2' && section.id !== 'rome-3' && section.id !== 'rome-4' && section.id !== 'rome-5') && {
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  backgroundRepeat: 'no-repeat'
                })
              }}
            >
              {/* Section Title - Hidden for cleaner look */}
              <div className="absolute top-8 left-1/2 transform -translate-x-1/2 text-center z-20 opacity-0">
                <h2 className="text-4xl font-bold font-serif mb-2">{section.title}</h2>
                <div className="w-32 h-1 bg-current opacity-50 mx-auto"></div>
              </div>

              {/* Feature Map Area */}
              <div className="relative w-full max-w-full h-full min-h-screen p-8 pt-24 overflow-hidden">
                
                {/* Feature Roads/Paths System - Roma üçün Antik Mısır kimi kavisli xətlər */}
                <svg 
                  className="absolute inset-0 w-full h-full pointer-events-none z-5" 
                  viewBox="0 0 100 100" 
                  preserveAspectRatio="none"
                  style={{ 
                    width: '100%', 
                    height: '100%',
                    left: 0,
                    top: 0
                  }}
                >
                  {/* Sequential Connecting Roads - Roma kartları arası bağlantılar */}
                  {section.features.map((feature, index) => {
                    if (index === 0) return null;
                    
                    const prevFeature = section.features[index - 1];
                    const isUnlocked = userUnlockedFeatures.some(uf => uf.featureId === feature.id);
                    const isPrevUnlocked = userUnlockedFeatures.some(uf => uf.featureId === prevFeature.id);
                    
                    // Kartların mərkəz koordinatları - transform-translate məsafəsini düzəldirəm
                    const x1 = prevFeature.position.x;
                    const y1 = prevFeature.position.y;
                    const x2 = feature.position.x;
                    const y2 = feature.position.y;
                    
                    const dx = x2 - x1;
                    const dy = y2 - y1;
                    const distance = Math.sqrt(dx * dx + dy * dy);
                    
                    // Kavisli xət üçün kontrol nöqtələri
                    const midX = (x1 + x2) / 2;
                    const midY = (y1 + y2) / 2;
                    
                    // Kavis gücü və yönü
                    const angle = Math.atan2(dy, dx);
                    const perpAngle = angle + Math.PI / 2;
                    const curveStrength = distance * 0.3; // Daha belirgin kavis
                    
                    // Alternativ kavis yönləri (daha dramatik)
                    const curveDirection = index % 2 === 0 ? 1 : -1;
                    const controlX = midX + Math.cos(perpAngle) * curveStrength * curveDirection;
                    const controlY = midY + Math.sin(perpAngle) * curveStrength * curveDirection;
                    
                    // Xət rəngi - əvvəlki kart açıbsa ağ, bağlıysa qırmızı
                    const strokeColor = isPrevUnlocked ? "#FFFFFF" : "#B91C1C";
                    
                    return (
                      <g key={`curved-path-${feature.id}`}>
                        <path
                          d={`M ${x1} ${y1} Q ${controlX} ${controlY} ${x2} ${y2}`}
                          stroke={strokeColor}
                          strokeWidth="6"
                          fill="none"
                          className="transition-all duration-1000 ease-in-out"
                          opacity="0.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          vectorEffect="non-scaling-stroke"
                        />
                      </g>
                    );
                  })}
                </svg>
                
                {/* Roma Features Map */}
                {section.features.map((feature, featureIndex) => {
                  const IconComponent = feature.icon;
                  const isUnlocked = userUnlockedFeatures.some(uf => uf.featureId === feature.id);
                  const hasXpReward = userUnlockedFeatures.find(uf => uf.featureId === feature.id)?.xpReward;
                  const isNextUnlockable = getNextUnlockableFeature() === feature.id;
                  
                  return (
                    <div
                      key={feature.id}
                      className="absolute transition-all duration-500 transform-gpu will-change-transform"
                      style={{
                        left: `${feature.position.x}%`,
                        top: `${feature.position.y}%`,
                        transform: 'translate(-50%, -50%)',
                        zIndex: isUnlocked ? 25 : (isNextUnlockable ? 20 : 15)
                      }}
                    >
                      {/* Feature Card - Antik Mısır kilid sistemi ilə */}
                      <div
                        onClick={() => {
                          console.log('🏛️ Roma kart tıklama:', {
                            featureId: feature.id,
                            sectionId: section.id,
                            isUnlocked,
                            isNextUnlockable,
                            canClick: isUnlocked || isNextUnlockable
                          });
                          
                          if (isUnlocked || isNextUnlockable) {
                            handleFeatureClick(feature, section.id);
                          }
                        }}
                        className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-all duration-500 hover:scale-110"
                        style={{ 
                          left: `${feature.position.x}%`, 
                          top: `${feature.position.y}%`,
                          zIndex: isNextUnlockable ? 20 : 10
                        }}
                      >
                        <div
                          className={`
                            relative rounded-lg border-2 transition-all duration-500 transform
                            ${isNextUnlockable 
                              ? 'w-24 h-16 bg-gradient-to-br from-red-600 via-red-500 to-red-700 border-red-300 shadow-lg shadow-red-400/50 scale-[1.35]'
                              : isUnlocked
                              ? 'w-20 h-14 bg-gradient-to-br from-red-700 to-red-800 border-red-500 shadow-lg shadow-red-500/50'
                              : 'w-20 h-14 bg-gradient-to-br from-gray-500 via-gray-600 to-gray-700 border-gray-500 hover:border-gray-400'
                            }
                            shadow-inner
                          `}
                        >
                          {/* Roman Stone Texture Overlay */}
                          <div className="absolute inset-0 rounded-lg opacity-30 bg-gradient-to-br from-transparent via-red-400/20 to-red-800/40"></div>
                          
                          {/* Lock Overlay for Locked Cards - Antik Mısır sistemi */}
                          {!isUnlocked && !isNextUnlockable && (
                            <div className="absolute inset-0 rounded-lg flex items-center justify-center">
                              <div className="relative">
                                {/* Zincir Tasarımı - Çarpı Şekli */}
                                <div className="absolute inset-0 w-16 h-16 flex items-center justify-center">
                                  {/* Dikey Zincir */}
                                  <div className="absolute w-1 h-12 bg-gradient-to-b from-gray-400 to-gray-600 rounded-full shadow-sm"></div>
                                  {/* Yatay Zincir */}
                                  <div className="absolute h-1 w-12 bg-gradient-to-r from-gray-400 to-gray-600 rounded-full shadow-sm"></div>
                                  {/* Zincir Halkaları */}
                                  <div className="absolute -top-2 w-3 h-3 border-2 border-gray-500 rounded-full bg-gray-600"></div>
                                  <div className="absolute -bottom-2 w-3 h-3 border-2 border-gray-500 rounded-full bg-gray-600"></div>
                                  <div className="absolute -left-2 w-3 h-3 border-2 border-gray-500 rounded-full bg-gray-600"></div>
                                  <div className="absolute -right-2 w-3 h-3 border-2 border-gray-500 rounded-full bg-gray-600"></div>
                                </div>
                                
                                {/* Ortada Ana Kilit */}
                                <div className="relative z-10 bg-gray-700 p-1 rounded-lg shadow-2xl">
                                  {/* Kilit Gövdesi */}
                                  <div className="w-8 h-6 bg-gradient-to-b from-gray-500 to-gray-700 rounded-sm border-2 border-gray-400 shadow-lg">
                                    <div className="w-full h-full bg-gradient-to-b from-gray-600 to-gray-800 rounded-sm"></div>
                                  </div>
                                  {/* Kilit Halka */}
                                  <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 w-4 h-4 border-2 border-gray-400 rounded-full bg-transparent shadow-md"></div>
                                  {/* Kilit Deliği */}
                                  <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-1 h-3 bg-gray-900 rounded-full"></div>
                                  {/* Kilit Parlaklığı */}
                                  <div className="absolute top-0 left-0 w-2 h-2 bg-gray-300 rounded-full opacity-60"></div>
                                </div>
                              </div>
                            </div>
                          )}
                          
                          {/* Next Unlockable Card Lock System - Qırmızı tema */}
                          {!isUnlocked && isNextUnlockable && (
                            <div className="absolute inset-0 rounded-lg flex items-center justify-center">
                              <div className="relative">
                                {/* Zincir Tasarımı - Çarpı Şekli - Qırmızı tonlar */}
                                <div className="absolute inset-0 w-16 h-16 flex items-center justify-center">
                                  {/* Dikey Zincir - Qırmızı tonlar */}
                                  <div className="absolute w-1 h-12 bg-gradient-to-b from-red-400 to-red-600 rounded-full shadow-sm"></div>
                                  {/* Yatay Zincir - Qırmızı tonlar */}
                                  <div className="absolute h-1 w-12 bg-gradient-to-r from-red-400 to-red-600 rounded-full shadow-sm"></div>
                                  {/* Zincir Halkaları - Qırmızı tonlar */}
                                  <div className="absolute -top-2 w-3 h-3 border-2 border-red-500 rounded-full bg-red-600"></div>
                                  <div className="absolute -bottom-2 w-3 h-3 border-2 border-red-500 rounded-full bg-red-600"></div>
                                  <div className="absolute -left-2 w-3 h-3 border-2 border-red-500 rounded-full bg-red-600"></div>
                                  <div className="absolute -right-2 w-3 h-3 border-2 border-red-500 rounded-full bg-red-600"></div>
                                </div>
                                
                                {/* Ortada Ana Kilit - Qırmızı tema */}
                                <div className="relative z-10 bg-red-700 p-1 rounded-lg shadow-2xl">
                                  {/* Kilit Gövdesi */}
                                  <div className="w-8 h-6 bg-gradient-to-b from-red-500 to-red-700 rounded-sm border-2 border-red-400 shadow-lg">
                                    <div className="w-full h-full bg-gradient-to-b from-red-600 to-red-800 rounded-sm"></div>
                                  </div>
                                  {/* Kilit Halka */}
                                  <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 w-4 h-4 border-2 border-red-400 rounded-full bg-transparent shadow-md"></div>
                                  {/* Kilit Deliği */}
                                  <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-1 h-3 bg-red-900 rounded-full"></div>
                                  {/* Kilit Parlaklığı */}
                                  <div className="absolute top-0 left-0 w-2 h-2 bg-red-300 rounded-full opacity-80"></div>
                                </div>
                              </div>
                            </div>
                          )}
                          
                          <div className="relative flex flex-col items-center justify-center h-full p-2 text-center">
                            <IconComponent className={`w-5 h-5 ${isUnlocked || isNextUnlockable ? 'text-red-100 drop-shadow-lg' : 'text-stone-400'}`} />
                          </div>

                          {/* Roman Card Glow Effect for Unlocked/Unlockable */}
                          {(isUnlocked || isNextUnlockable) && (
                            <>
                              <div className="absolute inset-0 rounded-lg bg-gradient-to-r from-red-500/20 via-red-600/20 to-red-700/20 animate-pulse"></div>
                              {isUnlocked && (
                                <div className="absolute -top-1 -right-1 w-5 h-5 bg-green-500 rounded-full flex items-center justify-center border-2 border-red-200 shadow-lg">
                                  <span className="text-white text-xs font-bold">✓</span>
                                </div>
                              )}
                            </>
                          )}

                          {/* XP Badge for Roman Unlocked Features - Sol üst köşə */}
                          {(() => {
                            const userFeature = userUnlockedFeatures?.find(uf => uf.featureId === feature.id);
                            return userFeature && userFeature.xpReward ? (
                              <div className="absolute -top-1 -left-1 z-30">
                                <div className="bg-purple-600 text-white px-1.5 py-0.5 rounded-md text-xs font-bold shadow-lg border border-purple-400">
                                  +{userFeature.xpReward}
                                </div>
                              </div>
                            ) : null;
                          })()}
                        </div>

                        {/* Feature Name Tooltip */}
                        <div className={`
                          absolute top-full mt-2 left-1/2 transform -translate-x-1/2 px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-all duration-500
                          ${isUnlocked || isNextUnlockable ? 'bg-red-600 text-white' : 'bg-stone-700 text-stone-300'}
                        `}>
                          {feature.name}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            );
          })}
        </div>

        {/* Modal - Roma Kartları üçün */}
        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogContent className="p-0 max-w-2xl w-full h-[400px] bg-gradient-to-b from-red-700 to-red-900 border-red-600">
            {selectedFeature && (
              <div className="flex h-full">
                {/* Sol Kısım - Visual */}
                <div className="w-1/2 flex items-center justify-center bg-red-800 relative overflow-hidden">
                  <div className="absolute inset-0 bg-red-900/20"></div>
                  <div className="relative z-10 text-center">
                    <div className="mb-4">
                      <div className="w-28 h-28 mx-auto bg-gradient-to-br from-red-600 to-rose-700 rounded-2xl shadow-2xl flex items-center justify-center border-4 border-red-400">
                        <div className="relative">
                          <selectedFeature.icon className="w-14 h-14 drop-shadow-2xl filter brightness-110 text-red-100 opacity-100" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Sağ Kısım - Roma Information */}
                <div className="w-1/2 p-6 space-y-4 flex flex-col justify-center bg-red-900">
                  {/* Card Name */}
                  <h3 className="text-2xl font-bold text-center font-serif text-red-200">
                    {selectedFeature.name}
                  </h3>
                  
                  {/* Description */}
                  <p className="text-center leading-tight px-3 py-1 text-red-100" style={{ fontSize: '9px', lineHeight: '1.2' }}>
                    {selectedFeature.description}
                  </p>

                  {/* Cost and XP Reward */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-center space-x-2 text-lg font-bold rounded-lg p-3 bg-red-800">
                      <Coins className="w-5 h-5 text-red-400" />
                      <span className="text-red-300">{selectedFeature.cost}</span>
                      <span className="text-sm text-red-400">coin</span>
                    </div>

                    <div className="flex items-center justify-center space-x-2 text-lg font-bold rounded-lg p-3 bg-purple-900">
                      <Star className="w-5 h-5 text-purple-400" />
                      <span className="text-purple-300">
                        +{selectedFeature.cost}
                      </span>
                      <span className="text-sm text-purple-400">XP</span>
                    </div>
                  </div>

                  {/* Action Button - Roma İlkel Çağ kimi dəqiq dizayn */}
                  {(() => {
                    const userFeature = userUnlockedFeatures?.find(uf => uf.featureId === selectedFeature.id);
                    const isAlreadyUnlocked = userFeature && userFeature.xpReward;
                    
                    if (isAlreadyUnlocked) {
                      return (
                        <div className="text-center space-y-2">
                          <div className="flex items-center justify-center space-x-2 text-green-400">
                            <Star className="w-5 h-5" />
                            <span className="font-bold">Kart Açıldı!</span>
                          </div>
                          <p className="text-red-400 text-sm">
                            Bu kartın faydalarından artıq yararlanırsınız
                          </p>
                        </div>
                      );
                    }
                    
                    return (
                      <>
                        <Button 
                          onClick={handleUnlockFeature}
                          disabled={isUnlocking || !user || (selectedFeature.cost > 0 && user.coins < selectedFeature.cost)}
                          className="w-full bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 text-white font-bold py-3 rounded-lg shadow-lg transform transition hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {isUnlocking ? (
                            <>
                              <div className="w-4 h-4 mr-2 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                              Açılıyor...
                            </>
                          ) : (
                            <>
                              <Star className="w-4 h-4 mr-2" />
                              Kartı Aç
                            </>
                          )}
                        </Button>
                        
                        <div className="text-center text-xs text-red-400">
                          Mevcut bakiye: <span className="text-yellow-400 font-bold">{user?.coins || 0}</span> coin
                        </div>
                      </>
                    );
                  })()}
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

      </div>
    );
  }

  // İlkel Çağ seçildiyi zaman - hazırki sistemi göstər
  if (selectedAge === 'primitive' && !showGameMenu) {
    return (
      <div className="h-screen relative overflow-hidden w-full max-w-full mobile-no-horizontal-scroll">
        {/* Fixed Header with Progress - Floating Over Background */}
        <div className="absolute top-0 left-0 right-0 z-30 h-16">
          <div className="flex items-center justify-between px-2 py-2 h-full">
            {/* Back Button - Menyu */}
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => {
                console.log('🏠 OYUN MENYUSUNA DÖNÜŞ - Oyun menyusuna dönülür');
                setSelectedAge(null);
                setShowGameMenu(true);
              }}
              className="bg-amber-800/80 text-amber-100 border-amber-600 hover:bg-amber-700/80 p-2"
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>

          {/* XP and Coins Display - İkili XP Sistemi */}
          <div className="flex items-center space-x-2">
            {/* Ümumi XP (Heç vaxt sıfırlanmır) */}
            <div className="flex items-center space-x-1">
              <span className="text-purple-400 text-base">⭐</span>
              <span className="text-amber-100 font-bold text-xs">
                {isRefreshing ? '...' : getTotalUserXp()}
              </span>
            </div>
            {/* Coins */}
            <div className="flex items-center space-x-1 mr-4">
              <Coins className={`w-3 h-3 text-yellow-400 ${isRefreshing ? 'animate-spin' : ''}`} />
              <span className="text-amber-100 font-bold text-xs">
                {isRefreshing ? '...' : (user?.coins || 0)}
              </span>
            </div>
          </div>

          {/* Current Age Title and Progress - Çağ-spesifik XP (Yeni çağda sıfırlanır) */}
          <div className="flex items-center space-x-2">
            <h1 className="text-amber-100 font-bold text-xs whitespace-nowrap">
              İlkel Çağ
            </h1>
            <div className="flex items-center space-x-1">
              <span className="text-amber-100 font-bold text-xs">
                {getCurrentPrimitiveXp()}/{getPrimitiveAgeMaxXp()}
              </span>
              <div className="w-12 bg-stone-700/60 rounded-full h-1.5">
                <div 
                  className="bg-gradient-to-r from-amber-700 to-yellow-600 h-1.5 rounded-full transition-all duration-700"
                  style={{ width: `${(getCurrentPrimitiveXp() / getPrimitiveAgeMaxXp()) * 100}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Scrollable Map Container - Full Screen Background */}
      <div 
        ref={containerRef}
        className="h-full overflow-y-auto overflow-x-hidden w-full mobile-no-horizontal-scroll city-page-container"
        onScroll={handleScroll}
        style={{ 
          scrollbarWidth: 'none',
          msOverflowStyle: 'none',
          touchAction: 'pan-y',
          overscrollBehavior: 'contain'
        }}
      >
        {MAP_SECTIONS.map((section, sectionIndex) => {
          // Səhifə kilit sistemi - əgər section kilitlidirsə, göstərmə
          if (!getUnlockedSections().includes(section.id)) return null;
          
          // Statik stil - sadəcə İlkel Çağ
          const sectionStyle = {
            bgColor: 'from-amber-900 via-orange-800 to-red-900',
            textColor: 'text-amber-100'
          };
          
          return (
          <div
            key={section.id}
            className={`relative h-screen w-full max-w-full bg-gradient-to-b ${sectionStyle.bgColor} ${sectionStyle.textColor}`}
          >
            {/* Enhanced Section Background Elements */}
            <div className="absolute inset-0 overflow-hidden">
              {/* Background Image for First Primitive Page */}
              {section.id === 'primitive-1' ? (
                <>
                  <div 
                    className="absolute inset-0 w-full h-full bg-cover bg-center bg-no-repeat"
                    style={{
                      backgroundImage: `url(${primitiveBackground})`,
                      opacity: 0.8
                    }}
                  />
                  {/* Qırmızımtıl Ton Overlay */}
                  <div className="absolute inset-0 w-full h-full bg-gradient-to-b from-red-900/20 via-orange-800/30 to-amber-700/25 mix-blend-multiply"></div>
                </>
              ) : section.id === 'primitive-2' ? (
                <>
                  <div 
                    className="absolute inset-0 w-full h-full bg-cover bg-center bg-no-repeat"
                    style={{
                      backgroundImage: `url(${primitive2Background})`,
                      opacity: 0.85
                    }}
                  />
                  {/* Çəhrayı/Narıncı Ton Overlay */}
                  <div className="absolute inset-0 w-full h-full bg-gradient-to-b from-amber-900/25 via-orange-800/35 to-red-700/30 mix-blend-multiply"></div>
                </>
              ) : section.id === 'primitive-3' ? (
                <>
                  <div 
                    className="absolute inset-0 w-full h-full bg-cover bg-center bg-no-repeat"
                    style={{
                      backgroundImage: `url(${primitive3Background})`,
                      opacity: 0.8
                    }}
                  />
                  {/* Günbatımı/Ateş Ton Overlay */}
                  <div className="absolute inset-0 w-full h-full bg-gradient-to-b from-red-900/20 via-orange-900/25 to-amber-800/20 mix-blend-multiply"></div>
                </>
              ) : section.id === 'primitive-4' ? (
                <>
                  <div 
                    className="absolute inset-0 w-full h-full bg-cover bg-center bg-no-repeat"
                    style={{
                      backgroundImage: `url(${primitive4Background})`,
                      opacity: 0.85
                    }}
                  />
                </>
              ) : section.id === 'primitive-5' ? (
                <>
                  <div 
                    className="absolute inset-0 w-full h-full bg-cover bg-center bg-no-repeat"
                    style={{
                      backgroundImage: `url(${primitive5Background})`,
                      opacity: 0.8
                    }}
                  />
                </>
              ) : null}




            </div>

            {/* Section Title - Hidden for cleaner look */}
            <div className="absolute top-8 left-1/2 transform -translate-x-1/2 text-center z-20 opacity-0">
              <h2 className="text-4xl font-bold font-serif mb-2">{section.title}</h2>
              <div className="w-32 h-1 bg-current opacity-50 mx-auto"></div>
            </div>

            {/* Feature Map Area */}
            <div className="relative w-full max-w-full h-full min-h-screen p-8 pt-24 overflow-hidden">
              
              {/* Feature Roads/Paths System - Orta Çağ Şərq üçün Roma kimi kavisli xətlər */}
              <svg 
                className="absolute inset-0 w-full h-full pointer-events-none z-5" 
                viewBox="0 0 100 100" 
                preserveAspectRatio="none"
                style={{ 
                  width: '100%', 
                  height: '100%',
                  left: 0,
                  top: 0
                }}
              >
                {/* Sequential Connecting Roads - Orta Çağ Şərq kartları arası bağlantılar */}
                {section.features.map((feature, index) => {
                  if (index === 0) return null;
                  
                  const prevFeature = section.features[index - 1];
                  const isUnlocked = userUnlockedFeatures.some(uf => uf.featureId === feature.id);
                  const isPrevUnlocked = userUnlockedFeatures.some(uf => uf.featureId === prevFeature.id);
                  
                  // Kartların mərkəz koordinatları - transform-translate məsafəsini düzəldirəm
                  const x1 = prevFeature.position.x;
                  const y1 = prevFeature.position.y;
                  const x2 = feature.position.x;
                  const y2 = feature.position.y;
                  
                  const dx = x2 - x1;
                  const dy = y2 - y1;
                  const distance = Math.sqrt(dx * dx + dy * dy);
                  
                  // Kavisli xət üçün kontrol nöqtələri
                  const midX = (x1 + x2) / 2;
                  const midY = (y1 + y2) / 2;
                  
                  // Kavis gücü və yönü
                  const angle = Math.atan2(dy, dx);
                  const perpAngle = angle + Math.PI / 2;
                  const curveStrength = distance * 0.3; // Daha belirgin kavis
                  
                  // Alternativ kavis yönləri (daha dramatik)
                  const curveDirection = index % 2 === 0 ? 1 : -1;
                  const controlX = midX + Math.cos(perpAngle) * curveStrength * curveDirection;
                  const controlY = midY + Math.sin(perpAngle) * curveStrength * curveDirection;
                  
                  // Orta Çağ Şərq üçün sarımtıl tema xətt rəngi - Antik Çin sistemi kimi
                  const strokeColor = isPrevUnlocked ? "#FFFFFF" : "#F59E0B"; // Ağ və ya amber-500
                  
                  return (
                    <g key={`middle-east-curved-path-${feature.id}`}>
                      <path
                        d={`M ${x1} ${y1} Q ${controlX} ${controlY} ${x2} ${y2}`}
                        stroke={strokeColor}
                        strokeWidth="6"
                        fill="none"
                        className="transition-all duration-1000 ease-in-out"
                        opacity="0.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        vectorEffect="non-scaling-stroke"
                      />
                    </g>
                  );
                })}
              </svg>

              {/* Footprint Trails sistemi tamamilə silindi - sadəcə kiçik ayaq izləri qaldı */}

              {/* Feature Cards */}
              {section.features.map((feature) => {
                // SAFETY CHECK: Position undefined olduğu halda default position ver
                if (!feature.position || typeof feature.position.x === 'undefined' || typeof feature.position.y === 'undefined') {
                  console.warn(`⚠️ Feature ${feature.id} has missing position data - skipping render`);
                  return null;
                }
                
                const IconComponent = feature.icon;
                // XP-KART SİNXRONİZASİYA SİSTEMİ: userUnlockedFeatures array-də varsa açıq
                const isUnlocked = userUnlockedFeatures.some(uf => uf.featureId === feature.id);
                const isNextUnlockable = canUnlockFeature(feature.id);
                
                return (
                  <div
                    key={feature.id}
                    onClick={() => handleFeatureClick(feature.id, section.id)}
                    className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-all duration-500 hover:scale-110"
                    style={{ 
                      left: `${feature.position.x}%`, 
                      top: `${feature.position.y}%`,
                      zIndex: isNextUnlockable ? 20 : 10
                    }}
                  >
                    <div
                      className={`
                        relative w-20 h-14 rounded-lg border-2 transition-all duration-500 transform
                        ${isNextUnlockable 
                          ? 'w-24 h-16 bg-gradient-to-br from-yellow-600 via-yellow-500 to-yellow-700 border-yellow-300 shadow-lg shadow-yellow-400/50 scale-[1.35]'
                          : isUnlocked
                          ? 'w-20 h-14 bg-gradient-to-br from-yellow-700 to-yellow-800 border-yellow-500 shadow-lg shadow-yellow-500/50'
                          : 'w-20 h-14 bg-gradient-to-br from-gray-500 via-gray-600 to-gray-700 border-gray-500 hover:border-gray-400'
                        }
                        shadow-inner
                      `}
                    >
                      {/* Stone Texture Overlay */}
                      <div className="absolute inset-0 rounded-lg opacity-30 bg-gradient-to-br from-transparent via-stone-400/20 to-stone-800/40"></div>
                      
                      {/* Lock Overlay for Locked Cards - Antik Roma sistemi */}
                      {!isUnlocked && !isNextUnlockable && (
                        <div className="absolute inset-0 rounded-lg flex items-center justify-center">
                          <div className="relative">
                            {/* Zincir Tasarımı - Çarpı Şekli */}
                            <div className="absolute inset-0 w-16 h-16 flex items-center justify-center">
                              {/* Dikey Zincir */}
                              <div className="absolute w-1 h-12 bg-gradient-to-b from-gray-400 to-gray-600 rounded-full shadow-sm"></div>
                              {/* Yatay Zincir */}
                              <div className="absolute h-1 w-12 bg-gradient-to-r from-gray-400 to-gray-600 rounded-full shadow-sm"></div>
                              {/* Zincir Halkaları */}
                              <div className="absolute -top-2 w-3 h-3 border-2 border-gray-500 rounded-full bg-gray-600"></div>
                              <div className="absolute -bottom-2 w-3 h-3 border-2 border-gray-500 rounded-full bg-gray-600"></div>
                              <div className="absolute -left-2 w-3 h-3 border-2 border-gray-500 rounded-full bg-gray-600"></div>
                              <div className="absolute -right-2 w-3 h-3 border-2 border-gray-500 rounded-full bg-gray-600"></div>
                            </div>
                            
                            {/* Ortada Ana Kilit */}
                            <div className="relative z-10 bg-gray-700 p-1 rounded-lg shadow-2xl">
                              {/* Kilit Gövdesi */}
                              <div className="w-8 h-6 bg-gradient-to-b from-gray-500 to-gray-700 rounded-sm border-2 border-gray-400 shadow-lg">
                                <div className="w-full h-full bg-gradient-to-b from-gray-600 to-gray-800 rounded-sm"></div>
                              </div>
                              {/* Kilit Halka */}
                              <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 w-4 h-4 border-2 border-gray-400 rounded-full bg-transparent shadow-md"></div>
                              {/* Kilit Deliği */}
                              <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-1 h-3 bg-gray-900 rounded-full"></div>
                              {/* Kilit Parlaklığı */}
                              <div className="absolute top-0 left-0 w-2 h-2 bg-gray-300 rounded-full opacity-60"></div>
                            </div>
                          </div>
                        </div>
                      )}
                      
                      {/* Next Unlockable Card Lock System - Sarımtıl tema */}
                      {!isUnlocked && isNextUnlockable && (
                        <div className="absolute inset-0 rounded-lg flex items-center justify-center">
                          <div className="relative">
                            {/* Zincir Tasarımı - Çarpı Şekli - Sarımtıl tonlar */}
                            <div className="absolute inset-0 w-16 h-16 flex items-center justify-center">
                              {/* Dikey Zincir - Sarımtıl tonlar */}
                              <div className="absolute w-1 h-12 bg-gradient-to-b from-yellow-400 to-yellow-600 rounded-full shadow-sm"></div>
                              {/* Yatay Zincir - Sarımtıl tonlar */}
                              <div className="absolute h-1 w-12 bg-gradient-to-r from-yellow-400 to-yellow-600 rounded-full shadow-sm"></div>
                              {/* Zincir Halkaları - Sarımtıl tonlar */}
                              <div className="absolute -top-2 w-3 h-3 border-2 border-yellow-500 rounded-full bg-yellow-600"></div>
                              <div className="absolute -bottom-2 w-3 h-3 border-2 border-yellow-500 rounded-full bg-yellow-600"></div>
                              <div className="absolute -left-2 w-3 h-3 border-2 border-yellow-500 rounded-full bg-yellow-600"></div>
                              <div className="absolute -right-2 w-3 h-3 border-2 border-yellow-500 rounded-full bg-yellow-600"></div>
                            </div>
                            
                            {/* Ortada Ana Kilit - Sarımtıl tema */}
                            <div className="relative z-10 bg-yellow-700 p-1 rounded-lg shadow-2xl">
                              {/* Kilit Gövdesi */}
                              <div className="w-8 h-6 bg-gradient-to-b from-yellow-500 to-yellow-700 rounded-sm border-2 border-yellow-400 shadow-lg">
                                <div className="w-full h-full bg-gradient-to-b from-yellow-600 to-yellow-800 rounded-sm"></div>
                              </div>
                              {/* Kilit Halka */}
                              <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 w-4 h-4 border-2 border-yellow-400 rounded-full bg-transparent shadow-md"></div>
                              {/* Kilit Deliği */}
                              <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-1 h-3 bg-yellow-900 rounded-full"></div>
                              {/* Kilit Parlaklığı */}
                              <div className="absolute top-0 left-0 w-2 h-2 bg-yellow-300 rounded-full opacity-80"></div>
                            </div>
                          </div>
                        </div>
                      )}
                      
                      <div className="relative flex flex-col items-center justify-center h-full p-2 text-center">
                        <IconComponent className={`w-5 h-5 ${isUnlocked || isNextUnlockable ? 'text-yellow-100 drop-shadow-lg' : 'text-stone-400'}`} />
                      </div>

                      {/* Medieval East Card Glow Effect for Unlocked/Unlockable */}
                      {(isUnlocked || isNextUnlockable) && (
                        <>
                          <div className="absolute inset-0 rounded-lg bg-gradient-to-r from-yellow-500/20 via-yellow-600/20 to-yellow-700/20 animate-pulse"></div>
                          {isUnlocked && (
                            <div className="absolute -top-1 -right-1 w-5 h-5 bg-green-500 rounded-full flex items-center justify-center border-2 border-yellow-200 shadow-lg">
                              <span className="text-white text-xs font-bold">✓</span>
                            </div>
                          )}
                          {/* Next Unlockable Glow for Scale Effect */}
                          {isNextUnlockable && (
                            <div className="absolute inset-0 rounded-lg bg-gradient-to-r from-yellow-400/30 via-yellow-500/30 to-yellow-600/30 animate-pulse"></div>
                          )}
                        </>
                      )}

                      {/* XP Badge for Medieval East Unlocked Features - Sol üst köşə */}
                      {(() => {
                        const userFeature = userUnlockedFeatures?.find(uf => uf.featureId === feature.id);
                        return userFeature && userFeature.xpReward ? (
                          <div className="absolute -top-1 -left-1 z-30">
                            <div className="bg-purple-600 text-white px-1.5 py-0.5 rounded-md text-xs font-bold shadow-lg border border-purple-400">
                              +{userFeature.xpReward}
                            </div>
                          </div>
                        ) : null;
                      })()}
                    </div>

                    {/* Feature Name Tooltip */}
                    <div className={`
                      absolute top-full mt-2 left-1/2 transform -translate-x-1/2 px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-all duration-500
                      ${isUnlocked || isNextUnlockable ? 'bg-yellow-600 text-white' : 'bg-stone-700 text-stone-300'}
                    `}>
                      {feature.name}
                    </div>
                  </div>
                );
              })}
              

            </div>

            {/* 5-ci səhifənin sonunda "Antik Çağa Keç" butonu - Hazırda deaktiv */}
            {section.id === 'primitive-5' && isPrimitiveAgeCompleted() && (
              <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-30">
                <Button 
                  disabled={true}
                  className="bg-gray-500 text-gray-300 px-8 py-4 text-lg font-bold rounded-lg shadow-2xl cursor-not-allowed opacity-50"
                >
                  <Crown className="w-6 h-6 mr-3" />
                  Antik Çağ (Tezliklə)
                </Button>
              </div>
            )}

            {/* HƏR BÖLMƏ ÜÇÜN AYRІ MODAL - İlkel Çağ */}
            {section.id.startsWith('primitive-') && (
              <Dialog open={isModalOpen && selectedSection === section.id && selectedSection?.startsWith('primitive-')} onOpenChange={setIsModalOpen}>
                <DialogContent className="max-w-2xl w-full overflow-hidden p-0 bg-stone-900 border-amber-600">
                  <DialogHeader className="hidden">
                    <DialogTitle>{selectedFeature?.name}</DialogTitle>
                  </DialogHeader>
                  {selectedFeature && selectedSection === section.id && (
                    <div className="flex flex-row h-96">
                      {/* Sol Kısım - 3D Visual */}
                      <div className="w-1/2 flex items-center justify-center bg-gradient-to-br from-amber-200 via-orange-300 to-red-400">
                        <div className="relative w-32 h-32 transform-gpu">
                          {/* Ana 3D Card Visual */}
                          <div className="relative w-full h-full rounded-lg shadow-2xl transform rotate-3 hover:rotate-0 transition-transform duration-500 bg-gradient-to-br from-amber-400 to-orange-600">
                            {/* 3D Depth Layers */}
                            <div className="absolute inset-0 bg-gradient-to-r from-amber-300/30 to-transparent rounded-lg"></div>
                            <div className="absolute inset-0 bg-gradient-to-b from-white/20 to-black/30 rounded-lg"></div>
                            
                            {/* Age-Specific Texture */}
                            <div className="absolute inset-1 rounded-md opacity-90 bg-gradient-to-br from-yellow-300 to-orange-700"
                                 style={{
                                   backgroundImage: `
                                     radial-gradient(circle at 20% 20%, rgba(255,255,255,0.3) 1px, transparent 1px),
                                     radial-gradient(circle at 80% 80%, rgba(0,0,0,0.3) 1px, transparent 1px),
                                     linear-gradient(45deg, rgba(0,0,0,0.1) 25%, transparent 25%),
                                     linear-gradient(-45deg, rgba(0,0,0,0.1) 25%, transparent 25%)
                                   `,
                                   backgroundSize: '6px 6px, 8px 8px, 4px 4px, 4px 4px'
                                 }}>
                            </div>
                            
                            {/* Center Icon */}
                            <div className="absolute inset-0 flex items-center justify-center">
                              <div className="relative">
                                {selectedFeature.id === 'cave' ? (
                                  /* Özel Mağara Tasarımı - Sadece İlkel Çağ için */
                                  <div className="relative w-20 h-16">
                                    <div className="absolute inset-0 bg-gradient-to-br from-stone-800 via-stone-900 to-black rounded-t-full border-2 border-stone-700 shadow-2xl">
                                      <div className="absolute inset-2 bg-gradient-to-b from-stone-900 to-black rounded-t-full opacity-80"></div>
                                      <div className="absolute inset-x-4 bottom-0 h-8 bg-gradient-to-t from-black via-stone-900 to-transparent rounded-b-full"></div>
                                      <div className="absolute top-0 left-1/4 w-1 h-4 bg-gradient-to-b from-stone-600 to-stone-800 rounded-b-full"></div>
                                      <div className="absolute top-0 right-1/4 w-1 h-3 bg-gradient-to-b from-stone-600 to-stone-800 rounded-b-full"></div>
                                      <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-1 h-5 bg-gradient-to-b from-stone-600 to-stone-800 rounded-b-full"></div>
                                      <div className="absolute inset-x-3 bottom-1 h-4 bg-gradient-to-t from-amber-300/30 to-transparent rounded-t-full"></div>
                                    </div>
                                    <div className="absolute -inset-2 bg-gradient-to-br from-stone-600 via-stone-700 to-stone-800 rounded-lg -z-10 opacity-60"></div>
                                    <div className="absolute -inset-1 bg-gradient-to-br from-stone-500 via-stone-600 to-stone-700 rounded-lg -z-10 opacity-40"></div>
                                  </div>
                                ) : (
                                  /* Normal Icons */
                                  <selectedFeature.icon className="w-14 h-14 drop-shadow-2xl filter brightness-110 text-amber-100 opacity-100" />
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Sağ Kısım - Age-Specific Information */}
                      <div className="w-1/2 p-6 space-y-4 flex flex-col justify-center bg-stone-900">
                        {/* Card Name */}
                        <h3 className="text-2xl font-bold text-center font-serif text-amber-200">
                          {selectedFeature.name}
                        </h3>
                        
                        {/* Description */}
                        <p className="text-center leading-tight px-3 py-1 text-amber-100" style={{ fontSize: '9px', lineHeight: '1.2' }}>
                          {selectedFeature.description}
                        </p>

                        {/* Cost and XP Reward */}
                        <div className="space-y-2">
                          <div className="flex items-center justify-center space-x-2 text-lg font-bold rounded-lg p-3 bg-stone-800">
                            <Coins className="w-5 h-5 text-yellow-400" />
                            <span className="text-yellow-300">{selectedFeature.cost}</span>
                            <span className="text-sm text-stone-400">coin</span>
                          </div>

                          <div className="flex items-center justify-center space-x-2 text-lg font-bold rounded-lg p-3" style={{ backgroundColor: '#8B5CF6' }}>
                            <Star className="w-5 h-5 text-white" />
                            <span className="text-white">
                              +{getPotentialXpReward(selectedFeature.id)}
                            </span>
                            <span className="text-sm text-purple-100">XP</span>
                          </div>
                        </div>

                        {/* Action Button - İlkel Çağ */}
                        {getXpRewardForFeature(selectedFeature.id) === null && (
                          <>
                            <Button 
                              onClick={handleUnlockFeature}
                              disabled={isUnlocking || !user || (selectedFeature.cost > 0 && user.coins < selectedFeature.cost)}
                              className="w-full bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white font-bold py-3 rounded-lg shadow-lg transform transition hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              {isUnlocking ? (
                                <>
                                  <div className="w-4 h-4 mr-2 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                  Açılıyor...
                                </>
                              ) : (
                                <>
                                  <Star className="w-4 h-4 mr-2" />
                                  Kartı Aç
                                </>
                              )}
                            </Button>
                            
                            <div className="text-center text-xs text-stone-400">
                              Mevcut bakiye: <span className="text-yellow-400 font-bold">{user?.coins || 0}</span> coin
                            </div>
                          </>
                        )}

                        {userUnlockedFeatures.some(uf => uf.featureId === selectedFeature.id) && (
                          <div className="text-center space-y-2">
                            <div className="flex items-center justify-center space-x-2 text-green-400">
                              <Star className="w-5 h-5" />
                              <span className="font-bold">Kart Açıldı!</span>
                            </div>
                            <p className="text-stone-400 text-sm">
                              Bu kartın faydalarından artıq yararlanırsınız
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </DialogContent>
              </Dialog>
            )}



          </div>
        );
        })}



      </div>


    </div>
    );
  }

  // Antik Çin seçildiyi zaman - tam Antik Roma/Mısır kimi sistem
  if (selectedAge === 'china' && !showGameMenu) {
    return (
      <div className="h-screen relative overflow-hidden w-full max-w-full mobile-no-horizontal-scroll">
        {/* Fixed Header with Progress - Çin Temaları - Şəffaf header */}
        <div className="absolute top-0 left-0 right-0 z-30 h-16">
          <div className="flex items-center justify-between px-2 py-2 h-full">
            {/* Back Button - Antik çağ menyusuna dön */}
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => {
                console.log('🏮 ANTIK ÇAĞ MENYUSUNA DÖNÜŞ - Oyun menyusuna dönülür');
                setSelectedAge(null);
                setShowAncientCivilizations(false);
                setShowGameMenu(true);
              }}
              className="bg-purple-800/80 text-purple-100 border-purple-600 hover:bg-purple-700/80 p-2"
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>

            {/* XP and Coins Display - İkili XP Sistemi */}
            <div className="flex items-center space-x-2">
              {/* Ümumi XP (Heç vaxt sıfırlanmır) */}
              <div className="flex items-center space-x-1">
                <span className="text-purple-400 text-base">⭐</span>
                <span className="text-purple-100 font-bold text-xs">
                  {isRefreshing ? '...' : getTotalUserXp()}
                </span>
              </div>
              {/* Coins */}
              <div className="flex items-center space-x-1 mr-4">
                <Coins className={`w-3 h-3 text-yellow-400 ${isRefreshing ? 'animate-spin' : ''}`} />
                <span className="text-purple-100 font-bold text-xs">
                  {isRefreshing ? '...' : (user?.coins || 0)}
                </span>
              </div>
            </div>

            {/* Current Age Title and Progress - Antik Çin progress dinamik */}
            <div className="flex items-center space-x-2">
              <h1 className="text-purple-100 font-bold text-xs whitespace-nowrap">
                Antik Çin
              </h1>
              <div className="flex items-center space-x-1">
                <span className="text-purple-100 font-bold text-xs">
                  {(() => {
                    // Antik Çin kartlarının XP-sini hesabla
                    const chinaFeatures = ANCIENT_CHINA_SECTIONS.flatMap(section => section.features.map(f => f.id));
                    const chinaUnlockedFeatures = userUnlockedFeatures.filter(uf => chinaFeatures.includes(uf.featureId));
                    const currentChinaXp = chinaUnlockedFeatures.reduce((sum, uf) => sum + (uf.xpReward || 0), 0);
                    const targetXp = 11500; // Antik Çin hedef XP (420+440+460+480+500)*5 = 11500
                    return `${currentChinaXp}/${targetXp}`;
                  })()}
                </span>
                <div className="w-12 bg-stone-700/60 rounded-full h-1.5">
                  <div 
                    className="bg-gradient-to-r from-purple-700 to-purple-500 h-1.5 rounded-full transition-all duration-700"
                    style={{ 
                      width: `${(() => {
                        const chinaFeatures = ANCIENT_CHINA_SECTIONS.flatMap(section => section.features.map(f => f.id));
                        const chinaUnlockedFeatures = userUnlockedFeatures.filter(uf => chinaFeatures.includes(uf.featureId));
                        const currentChinaXp = chinaUnlockedFeatures.reduce((sum, uf) => sum + (uf.xpReward || 0), 0);
                        const targetXp = 11500;
                        return Math.min(100, (currentChinaXp / targetXp) * 100);
                      })()}%` 
                    }}
                  ></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Scrollable Map Container - Çin Mapa Sistemləri */}
        <div 
          className="h-full overflow-y-auto overflow-x-hidden w-full mobile-no-horizontal-scroll city-page-container"
          style={{ 
            scrollbarWidth: 'none',
            msOverflowStyle: 'none',
            touchAction: 'pan-y',
            overscrollBehavior: 'contain'
          }}
        >
          {ANCIENT_CHINA_SECTIONS.map((section, sectionIndex) => {
            // Statik stil - Antik Çin bənövşəyi tonlar
            const sectionStyle = {
              bgColor: 'from-purple-600 via-indigo-500 to-purple-600',
              textColor: 'text-purple-100'
            };
            
            return (
            <div
              key={section.id}
              className={`relative h-screen w-full max-w-full bg-gradient-to-b ${sectionStyle.bgColor} ${sectionStyle.textColor}`}
                style={{
                  // China-1 səhifəsi üçün chinaBackground əlavə et
                  ...(section.id === 'china-1' && {
                    backgroundImage: `url(${chinaBackground})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    backgroundRepeat: 'no-repeat'
                  }),
                  // China-2 səhifəsi üçün china2Background əlavə et
                  ...(section.id === 'china-2' && {
                    backgroundImage: `url(${china2Background})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    backgroundRepeat: 'no-repeat'
                  }),
                  // China-3 səhifəsi üçün china3Background əlavə et
                  ...(section.id === 'china-3' && {
                    backgroundImage: `url(${china3Background})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    backgroundRepeat: 'no-repeat'
                  }),
                  // China-4 səhifəsi üçün china4Background əlavə et
                  ...(section.id === 'china-4' && {
                    backgroundImage: `url(${china4Background})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    backgroundRepeat: 'no-repeat'
                  }),
                  // China-5 səhifəsi üçün china5Background əlavə et
                  ...(section.id === 'china-5' && {
                    backgroundImage: `url(${china5Background})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    backgroundRepeat: 'no-repeat'
                  })
                }}
            >

              {/* Section Title - Hidden for cleaner look */}
              <div className="absolute top-8 left-1/2 transform -translate-x-1/2 text-center z-20 opacity-0">
                <h2 className="text-4xl font-bold font-serif mb-2">{section.title}</h2>
                <div className="w-32 h-1 bg-current opacity-50 mx-auto"></div>
              </div>

              {/* Feature Map Area */}
              <div className="relative w-full max-w-full h-full min-h-screen p-8 pt-24 overflow-hidden">
                
                {/* Feature Roads/Paths System - Çin üçün Antik Mısır kimi kavisli xətlər */}
                <svg 
                  className="absolute inset-0 w-full h-full pointer-events-none z-5" 
                  viewBox="0 0 100 100" 
                  preserveAspectRatio="none"
                  style={{ 
                    width: '100%', 
                    height: '100%',
                    left: 0,
                    top: 0
                  }}
                >
                  {/* Sequential Connecting Roads - Çin kartları arası bağlantılar */}
                  {section.features.map((feature, index) => {
                    if (index === 0) return null;
                    
                    const prevFeature = section.features[index - 1];
                    const isUnlocked = userUnlockedFeatures.some(uf => uf.featureId === feature.id);
                    const isPrevUnlocked = userUnlockedFeatures.some(uf => uf.featureId === prevFeature.id);
                    
                    // Kartların mərkəz koordinatları
                    const x1 = prevFeature.position.x;
                    const y1 = prevFeature.position.y;
                    const x2 = feature.position.x;
                    const y2 = feature.position.y;
                    
                    const dx = x2 - x1;
                    const dy = y2 - y1;
                    const distance = Math.sqrt(dx * dx + dy * dy);
                    
                    // Kavisli xət üçün kontrol nöqtələri
                    const midX = (x1 + x2) / 2;
                    const midY = (y1 + y2) / 2;
                    
                    // Kavis gücü və yönü
                    const angle = Math.atan2(dy, dx);
                    const perpAngle = angle + Math.PI / 2;
                    const curveStrength = distance * 0.3;
                    
                    // Alternativ kavis yönləri
                    const curveDirection = index % 2 === 0 ? 1 : -1;
                    const controlX = midX + Math.cos(perpAngle) * curveStrength * curveDirection;
                    const controlY = midY + Math.sin(perpAngle) * curveStrength * curveDirection;
                    
                    // Xət rəngi - əvvəlki kart açıbsa ağ, bağlıysa bənövşəyi
                    const strokeColor = isPrevUnlocked ? "#FFFFFF" : "#A855F7";
                    
                    return (
                      <g key={`curved-path-${feature.id}`}>
                        <path
                          d={`M ${x1} ${y1} Q ${controlX} ${controlY} ${x2} ${y2}`}
                          stroke={strokeColor}
                          strokeWidth="6"
                          fill="none"
                          className="transition-all duration-1000 ease-in-out"
                          opacity="0.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          vectorEffect="non-scaling-stroke"
                        />
                      </g>
                      );
                    
                    return null;
                  })}
                </svg>

                  {/* Feature Cards */}
                  {section.features.map((feature) => {
                    // SAFETY CHECK: Position undefined olduğu halda default position ver
                    if (!feature.position || typeof feature.position.x === 'undefined' || typeof feature.position.y === 'undefined') {
                      console.warn(`⚠️ Çin Feature ${feature.id} has missing position data - skipping render`);
                      return null;
                    }
                    
                    const IconComponent = feature.icon;
                    // XP-KART SİNXRONİZASİYA SİSTEMİ: userUnlockedFeatures array-də varsa açıq
                    const isUnlocked = userUnlockedFeatures.some(uf => uf.featureId === feature.id);
                    const isNextUnlockable = canUnlockFeature(feature.id);
                    
                    return (
                      <div
                        key={feature.id}
                        onClick={() => {
                          console.log(`🏮 Antik Çin kartı basıldı: ${feature.id}`, {
                            featureId: feature.id,
                            sectionId: section.id,
                            isUnlocked,
                            isNextUnlockable,
                            canClick: isUnlocked || isNextUnlockable
                          });
                          
                          if (isUnlocked || isNextUnlockable) {
                            handleFeatureClick(feature, section.id);
                          }
                        }}
                        className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-all duration-500 hover:scale-110"
                        style={{ 
                          left: `${feature.position.x}%`, 
                          top: `${feature.position.y}%`,
                          zIndex: isNextUnlockable ? 20 : 10
                        }}
                      >
                        <div
                          className={`
                            relative rounded-lg border-2 transition-all duration-500 transform
                            ${isNextUnlockable 
                              ? 'w-24 h-16 bg-gradient-to-br from-purple-600 via-purple-500 to-purple-700 border-purple-300 shadow-lg shadow-purple-400/50 scale-[1.35]'
                              : isUnlocked
                              ? 'w-20 h-14 bg-gradient-to-br from-purple-700 to-purple-800 border-purple-500 shadow-lg shadow-purple-500/50'
                              : 'w-20 h-14 bg-gradient-to-br from-gray-500 via-gray-600 to-gray-700 border-gray-500 hover:border-gray-400'
                            }
                            shadow-inner
                          `}
                        >
                          {/* Chinese Texture Overlay */}
                          <div className="absolute inset-0 rounded-lg opacity-30 bg-gradient-to-br from-transparent via-purple-400/20 to-purple-800/40"></div>
                          
                          {/* Lock Overlay for Locked Cards */}
                          {!isUnlocked && !isNextUnlockable && (
                            <div className="absolute inset-0 rounded-lg flex items-center justify-center">
                              <div className="relative">
                                {/* Zincir Tasarımı - Çarpı Şekli */}
                                <div className="absolute inset-0 w-16 h-16 flex items-center justify-center">
                                  {/* Dikey Zincir */}
                                  <div className="absolute w-1 h-12 bg-gradient-to-b from-gray-400 to-gray-600 rounded-full shadow-sm"></div>
                                  {/* Yatay Zincir */}
                                  <div className="absolute h-1 w-12 bg-gradient-to-r from-gray-400 to-gray-600 rounded-full shadow-sm"></div>
                                  {/* Zincir Halkaları */}
                                  <div className="absolute -top-2 w-3 h-3 border-2 border-gray-500 rounded-full bg-gray-600"></div>
                                  <div className="absolute -bottom-2 w-3 h-3 border-2 border-gray-500 rounded-full bg-gray-600"></div>
                                  <div className="absolute -left-2 w-3 h-3 border-2 border-gray-500 rounded-full bg-gray-600"></div>
                                  <div className="absolute -right-2 w-3 h-3 border-2 border-gray-500 rounded-full bg-gray-600"></div>
                                </div>
                                
                                {/* Ortada Ana Kilit */}
                                <div className="relative z-10 bg-gray-700 p-1 rounded-lg shadow-2xl">
                                  {/* Kilit Gövdesi */}
                                  <div className="w-8 h-6 bg-gradient-to-b from-gray-500 to-gray-700 rounded-sm border-2 border-gray-400 shadow-lg">
                                    <div className="w-full h-full bg-gradient-to-b from-gray-600 to-gray-800 rounded-sm"></div>
                                  </div>
                                  {/* Kilit Halka */}
                                  <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 w-4 h-4 border-2 border-gray-400 rounded-full bg-transparent shadow-md"></div>
                                  {/* Kilit Deliği */}
                                  <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-1 h-3 bg-gray-900 rounded-full"></div>
                                  {/* Kilit Parlaklığı */}
                                  <div className="absolute top-0 left-0 w-2 h-2 bg-gray-300 rounded-full opacity-60"></div>
                                </div>
                              </div>
                            </div>
                          )}
                          
                          {/* Next Unlockable Card Lock System - Bənövşəyi tema */}
                          {!isUnlocked && isNextUnlockable && (
                            <div className="absolute inset-0 rounded-lg flex items-center justify-center">
                              <div className="relative">
                                {/* Zincir Tasarımı - Çarpı Şekli - Bənövşəyi tonlar */}
                                <div className="absolute inset-0 w-16 h-16 flex items-center justify-center">
                                  {/* Dikey Zincir - Bənövşəyi tonlar */}
                                  <div className="absolute w-1 h-12 bg-gradient-to-b from-purple-400 to-purple-600 rounded-full shadow-sm"></div>
                                  {/* Yatay Zincir - Bənövşəyi tonlar */}
                                  <div className="absolute h-1 w-12 bg-gradient-to-r from-purple-400 to-purple-600 rounded-full shadow-sm"></div>
                                  {/* Zincir Halkaları - Bənövşəyi tonlar */}
                                  <div className="absolute -top-2 w-3 h-3 border-2 border-purple-500 rounded-full bg-purple-600"></div>
                                  <div className="absolute -bottom-2 w-3 h-3 border-2 border-purple-500 rounded-full bg-purple-600"></div>
                                  <div className="absolute -left-2 w-3 h-3 border-2 border-purple-500 rounded-full bg-purple-600"></div>
                                  <div className="absolute -right-2 w-3 h-3 border-2 border-purple-500 rounded-full bg-purple-600"></div>
                                </div>
                                
                                {/* Ortada Ana Kilit - Bənövşəyi tema */}
                                <div className="relative z-10 bg-purple-700 p-1 rounded-lg shadow-2xl">
                                  {/* Kilit Gövdesi */}
                                  <div className="w-8 h-6 bg-gradient-to-b from-purple-500 to-purple-700 rounded-sm border-2 border-purple-400 shadow-lg">
                                    <div className="w-full h-full bg-gradient-to-b from-purple-600 to-purple-800 rounded-sm"></div>
                                  </div>
                                  {/* Kilit Halka */}
                                  <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 w-4 h-4 border-2 border-purple-400 rounded-full bg-transparent shadow-md"></div>
                                  {/* Kilit Deliği */}
                                  <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-1 h-3 bg-purple-900 rounded-full"></div>
                                  {/* Kilit Parlaklığı */}
                                  <div className="absolute top-0 left-0 w-2 h-2 bg-purple-300 rounded-full opacity-80"></div>
                                </div>
                              </div>
                            </div>
                          )}
                          
                          <div className="relative flex flex-col items-center justify-center h-full p-2 text-center">
                            <IconComponent className={`w-5 h-5 ${isUnlocked || isNextUnlockable ? 'text-purple-100 drop-shadow-lg' : 'text-stone-400'}`} />
                          </div>

                          {/* Unlock Effects for Unlocked Cards */}
                          {isUnlocked && (
                            <>
                              <div className="absolute inset-0 rounded-lg bg-gradient-to-r from-purple-500/20 via-indigo-500/20 to-purple-500/20 animate-pulse"></div>
                              <div className="absolute -top-1 -right-1 w-5 h-5 bg-green-500 rounded-full flex items-center justify-center border-2 border-purple-200 shadow-lg">
                                <span className="text-white text-xs font-bold">✓</span>
                              </div>
                              
                              {/* XP Reward Badge - Database-dən gələn real XP */}
                              {(() => {
                                const userFeature = userUnlockedFeatures?.find(uf => uf.featureId === feature.id);
                                return userFeature && userFeature.xpReward ? (
                                  <div className="absolute -top-1 -left-1 z-30">
                                    <div className="bg-purple-600 text-white px-1.5 py-0.5 rounded-md text-xs font-bold shadow-lg border border-purple-400">
                                      +{userFeature.xpReward}
                                    </div>
                                  </div>
                                ) : null;
                              })()}
                            </>
                          )}
                        </div>

                        {/* Feature Name Tooltip */}
                        <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 whitespace-nowrap bg-purple-900/90 text-purple-100 px-2 py-1 rounded text-xs font-medium border border-purple-600 shadow-lg pointer-events-none">
                          {feature.name}
                        </div>
                      </div>
                    );
                })}
              </div>
            </div>
            );
          })}
        </div>

        {/* Modal Component - Orta Çağ Şərq tema */}
        {isModalOpen && selectedFeature && selectedSection?.startsWith('middle-east-') && (
            <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
              <DialogContent className="max-w-2xl w-full h-auto p-0 bg-gradient-to-br from-yellow-900 to-amber-900 border-yellow-600 shadow-2xl">
                <div className="flex h-auto">
                  {/* Sol Kısım - Medieval East Card Visual */}
                  <div className="w-1/2 bg-gradient-to-br from-yellow-800 to-amber-800 flex items-center justify-center relative border-r border-yellow-600">
                    <div className="relative w-32 h-24">
                      {/* Card Background - Orta Çağ Şərq teması - Sarımtıl arxaplan */}
                      <div className="absolute inset-0 rounded-lg border-2 border-yellow-500 shadow-2xl"
                           style={{
                             background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 30%, #b45309 70%, #92400e 100%)'
                           }}>
                        {/* Medieval East Texture Pattern */}
                        <div className="absolute inset-0 rounded-lg opacity-0">
                        </div>
                        
                        {/* Center Icon */}
                        <div className="absolute inset-0 flex items-center justify-center">
                          <selectedFeature.icon className="w-14 h-14 drop-shadow-2xl filter brightness-110 text-yellow-100 opacity-100" />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Sağ Kısım - Orta Çağ Şərq Information */}
                  <div className="w-1/2 p-6 space-y-4 flex flex-col justify-center bg-yellow-900">
                    {/* Card Name */}
                    <h3 className="text-2xl font-bold text-center font-serif text-yellow-200">
                      {selectedFeature.name}
                    </h3>
                    
                    {/* Description */}
                    <p className="text-center leading-tight px-3 py-1 text-yellow-100" style={{ fontSize: '9px', lineHeight: '1.2' }}>
                      {selectedFeature.description}
                    </p>

                    {/* Cost and XP Reward */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-center space-x-2 text-lg font-bold rounded-lg p-3 bg-yellow-800">
                        <Coins className="w-5 h-5 text-yellow-400" />
                        <span className="text-yellow-300">{selectedFeature.cost}</span>
                        <span className="text-sm text-yellow-400">coin</span>
                      </div>

                      <div className="flex items-center justify-center space-x-2 text-lg font-bold rounded-lg p-3" style={{ backgroundColor: '#8B5CF6' }}>
                        <Star className="w-5 h-5 text-white" />
                        <span className="text-white">
                          +{selectedFeature.cost}
                        </span>
                        <span className="text-sm text-purple-100">XP</span>
                      </div>
                    </div>

                    {/* Action Button - Orta Çağ Şərq İlkel Çağ kimi dəqiq dizayn */}
                    {(() => {
                      const userFeature = userUnlockedFeatures?.find(uf => uf.featureId === selectedFeature.id);
                      const isAlreadyUnlocked = userFeature && userFeature.xpReward;
                      
                      if (isAlreadyUnlocked) {
                        return (
                          <div className="text-center space-y-2">
                            <div className="flex items-center justify-center space-x-2 text-green-400">
                              <Star className="w-5 h-5" />
                              <span className="font-bold">Kart Açıldı!</span>
                            </div>
                            <p className="text-yellow-400 text-sm">
                              Bu kartın faydalarından artıq yararlanırsınız
                            </p>
                          </div>
                        );
                      }
                      
                      return (
                        <>
                          <Button 
                            onClick={handleUnlockFeature}
                            disabled={isUnlocking || !user || (selectedFeature.cost > 0 && user.coins < selectedFeature.cost)}
                            className="w-full bg-gradient-to-r from-yellow-600 to-amber-600 hover:from-yellow-700 hover:to-amber-700 text-white font-bold py-3 rounded-lg shadow-lg transform transition hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {isUnlocking ? (
                              <>
                                <div className="w-4 h-4 mr-2 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                Açılıyor...
                              </>
                            ) : (
                              <>
                                <Star className="w-4 h-4 mr-2" />
                                Kartı Aç
                              </>
                            )}
                          </Button>
                          
                          <div className="text-center text-xs text-yellow-400">
                            Mevcut bakiye: <span className="text-yellow-400 font-bold">{user?.coins || 0}</span> coin
                          </div>
                        </>
                      );
                    })()}
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          )}

        {/* Modal Component - Antik Çin tema */}
        {isModalOpen && selectedFeature && selectedSection?.startsWith('china-') && (
            <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
              <DialogContent className="max-w-2xl w-full h-auto p-0 bg-gradient-to-br from-purple-900 to-indigo-900 border-purple-600 shadow-2xl">
                <div className="flex h-auto">
                  {/* Sol Kısım - Çin Card Visual */}
                  <div className="w-1/2 bg-gradient-to-br from-purple-800 to-indigo-800 flex items-center justify-center relative border-r border-purple-600">
                    <div className="relative w-32 h-24">
                      {/* Card Background - Çin teması - Arxaplan rəngi ilə uyğunlaşdırılıb */}
                      <div className="absolute inset-0 rounded-lg border-2 border-purple-500 shadow-2xl"
                           style={{
                             background: 'linear-gradient(135deg, #7c3aed 0%, #6d28d9 30%, #5b21b6 70%, #4c1d95 100%)'
                           }}>
                        {/* Chinese Texture Pattern - Tamamilə aradan qaldırıldı */}
                        <div className="absolute inset-0 rounded-lg opacity-0">
                        </div>
                        
                        {/* Center Icon */}
                        <div className="absolute inset-0 flex items-center justify-center">
                          <selectedFeature.icon className="w-14 h-14 drop-shadow-2xl filter brightness-110 text-purple-100 opacity-100" />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Sağ Kısım - Antik Çin Information */}
                  <div className="w-1/2 p-6 space-y-4 flex flex-col justify-center bg-purple-900">
                    {/* Card Name */}
                    <h3 className="text-2xl font-bold text-center font-serif text-purple-200">
                      {selectedFeature.name}
                    </h3>
                    
                    {/* Description */}
                    <p className="text-center leading-tight px-3 py-1 text-purple-100" style={{ fontSize: '9px', lineHeight: '1.2' }}>
                      {selectedFeature.description}
                    </p>

                    {/* Cost and XP Reward */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-center space-x-2 text-lg font-bold rounded-lg p-3 bg-purple-800">
                        <Coins className="w-5 h-5 text-yellow-400" />
                        <span className="text-purple-300">{selectedFeature.cost}</span>
                        <span className="text-sm text-purple-400">coin</span>
                      </div>

                      <div className="flex items-center justify-center space-x-2 text-lg font-bold rounded-lg p-3 bg-purple-900">
                        <Star className="w-5 h-5 text-purple-400" />
                        <span className="text-purple-300">
                          +{selectedFeature.cost}
                        </span>
                        <span className="text-sm text-purple-400">XP</span>
                      </div>
                    </div>

                    {/* Action Button - Antik Çin İlkel Çağ kimi dəqiq dizayn */}
                    {(() => {
                      const userFeature = userUnlockedFeatures?.find(uf => uf.featureId === selectedFeature.id);
                      const isAlreadyUnlocked = userFeature && userFeature.xpReward;
                      
                      if (isAlreadyUnlocked) {
                        return (
                          <div className="text-center space-y-2">
                            <div className="flex items-center justify-center space-x-2 text-green-400">
                              <Star className="w-5 h-5" />
                              <span className="font-bold">Kart Açıldı!</span>
                            </div>
                            <p className="text-purple-400 text-sm">
                              Bu kartın faydalarından artıq yararlanırsınız
                            </p>
                          </div>
                        );
                      }
                      
                      return (
                        <>
                          <Button 
                            onClick={handleUnlockFeature}
                            disabled={isUnlocking || !user || (selectedFeature.cost > 0 && user.coins < selectedFeature.cost)}
                            className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-bold py-3 rounded-lg shadow-lg transform transition hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {isUnlocking ? (
                              <>
                                <div className="w-4 h-4 mr-2 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                Açılıyor...
                              </>
                            ) : (
                              <>
                                <Star className="w-4 h-4 mr-2" />
                                Kartı Aç
                              </>
                            )}
                          </Button>
                          
                          <div className="text-center text-xs text-purple-400">
                            Mevcut bakiye: <span className="text-yellow-400 font-bold">{user?.coins || 0}</span> coin
                          </div>
                        </>
                      );
                    })()}
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          )}
      </div>
    );
  }

  // Orta Çağ Şərq seçildiyi zaman - Antik Roma ilə dəqiq eyni struktur
  if (selectedAge === 'middle-east' && !showGameMenu) {
    return (
      <div className="h-screen relative overflow-hidden w-full max-w-full mobile-no-horizontal-scroll">
        {/* Fixed Header with Progress - Antik Roma kimi */}
        <div className="absolute top-0 left-0 right-0 z-30 h-16">
          <div className="flex items-center justify-between px-2 py-2 h-full">
            {/* Back Button - Orta çağ menyusuna dön */}
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => {
                console.log('🏰 ORTA ÇAĞ MENYUSUNA DÖNÜŞ - Oyun menyusuna dönülür');
                setSelectedAge(null);
                setShowMiddleCivilizations(false);
                setShowGameMenu(true);
              }}
              className="bg-amber-800/80 text-amber-100 border-amber-600 hover:bg-amber-700/80 p-2"
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>

            {/* XP and Coins Display - İkili XP Sistemi */}
            <div className="flex items-center space-x-2">
              {/* Ümumi XP (Heç vaxt sıfırlanmır) */}
              <div className="flex items-center space-x-1">
                <span className="text-purple-400 text-base">⭐</span>
                <span className="text-amber-100 font-bold text-xs">
                  {isRefreshing ? '...' : getTotalUserXp()}
                </span>
              </div>
              {/* Coins */}
              <div className="flex items-center space-x-1 mr-4">
                <Coins className={`w-3 h-3 text-yellow-400 ${isRefreshing ? 'animate-spin' : ''}`} />
                <span className="text-amber-100 font-bold text-xs">
                  {isRefreshing ? '...' : (user?.coins || 0)}
                </span>
              </div>
            </div>

            {/* Current Age Title and Progress - Orta Çağ Şərq progress dinamik */}
            <div className="flex items-center space-x-2">
              <h1 className="text-amber-100 font-bold text-xs whitespace-nowrap">
                Orta Çağ Şərq
              </h1>
              <div className="flex items-center space-x-1">
                <span className="text-amber-100 font-bold text-xs">
                  {getCurrentMiddleEastXp()}/14000
                </span>
                <div className="w-12 bg-stone-700/60 rounded-full h-1.5">
                  <div 
                    className="bg-gradient-to-r from-amber-700 to-yellow-600 h-1.5 rounded-full transition-all duration-700"
                    style={{ 
                      width: `${Math.min((getCurrentMiddleEastXp() / 14000) * 100, 100)}%`
                    }}
                  ></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Scrollable Map Container - Antik Roma kimi */}
        <div 
          className="h-full overflow-y-auto overflow-x-hidden w-full mobile-no-horizontal-scroll city-page-container"
          style={{ 
            scrollbarWidth: 'none',
            msOverflowStyle: 'none',
            touchAction: 'pan-y',
            overscrollBehavior: 'contain'
          }}
        >
          {MIDDLE_AGE_EAST_SECTIONS.map((section, sectionIndex) => {
            // Statik stil - Orta Çağ Şərq sarımtıl tonlar
            const sectionStyle = {
              bgColor: 'from-yellow-600 via-amber-500 to-orange-600',
              textColor: 'text-yellow-100'
            };
            
            return (
            <div
              key={section.id}
              className={`relative h-screen w-full max-w-full bg-gradient-to-b ${sectionStyle.bgColor} ${sectionStyle.textColor}`}
              style={{
                // Orta Çağ Şərq səhifələri üçün arxa plan şəkilləri
                ...(section.id === 'middle-east-1' && {
                  backgroundImage: `url(${middleEast1Background})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  backgroundRepeat: 'no-repeat'
                }),
                ...(section.id === 'middle-east-2' && {
                  backgroundImage: `url(${islamicCityBackground})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  backgroundRepeat: 'no-repeat'
                }),
                ...(section.id === 'middle-east-3' && {
                  backgroundImage: `url(${middleEast3Background})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  backgroundRepeat: 'no-repeat'
                }),
                ...(section.id === 'middle-east-4' && {
                  backgroundImage: `url(${middleEast4Background})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  backgroundRepeat: 'no-repeat'
                }),
                ...(section.id === 'middle-east-5' && {
                  backgroundImage: `url(${middleEast5Background})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  backgroundRepeat: 'no-repeat'
                })
              }}
            >
              {/* Section Title - Hidden for cleaner look */}
              <div className="absolute top-8 left-1/2 transform -translate-x-1/2 text-center z-20 opacity-0">
                <h2 className="text-4xl font-bold font-serif mb-2">{section.title}</h2>
                <div className="w-32 h-1 bg-current opacity-50 mx-auto"></div>
              </div>

              {/* Feature Map Area */}
              <div className="relative w-full max-w-full h-full min-h-screen p-8 pt-24 overflow-hidden">
                
                {/* Feature Roads/Paths System - Orta Çağ Şərq üçün kavisli xətlər */}
                <svg 
                  className="absolute inset-0 w-full h-full pointer-events-none z-5" 
                  viewBox="0 0 100 100" 
                  preserveAspectRatio="none"
                  style={{ 
                    width: '100%', 
                    height: '100%',
                    left: 0,
                    top: 0
                  }}
                >
                  {/* Sequential Connecting Roads - Orta Çağ Şərq kartları arası bağlantılar */}
                  {section.features.map((feature, index) => {
                    if (index === 0) return null;
                    
                    const prevFeature = section.features[index - 1];
                    const isUnlocked = hasXpReward(feature.id);
                    const isPrevUnlocked = hasXpReward(prevFeature.id);
                    
                    // Kartların mərkəz koordinatları - transform-translate məsafəsini düzəldirəm
                    const x1 = prevFeature.position.x;
                    const y1 = prevFeature.position.y;
                    const x2 = feature.position.x;
                    const y2 = feature.position.y;
                    
                    const dx = x2 - x1;
                    const dy = y2 - y1;
                    const distance = Math.sqrt(dx * dx + dy * dy);
                    
                    // Kavisli xət üçün kontrol nöqtələri
                    const midX = (x1 + x2) / 2;
                    const midY = (y1 + y2) / 2;
                    
                    // Kavis gücü və yönü
                    const angle = Math.atan2(dy, dx);
                    const perpAngle = angle + Math.PI / 2;
                    const curveStrength = distance * 0.3; // Daha belirgin kavis
                    
                    // Alternativ kavis yönləri (daha dramatik)
                    const curveDirection = index % 2 === 0 ? 1 : -1;
                    const controlX = midX + Math.cos(perpAngle) * curveStrength * curveDirection;
                    const controlY = midY + Math.sin(perpAngle) * curveStrength * curveDirection;
                    
                    // Orta Çağ Şərq üçün sarımtıl tema xətt rəngi - Antik Çin sistemi kimi
                    const strokeColor = isPrevUnlocked ? "#FFFFFF" : "#F59E0B"; // Ağ və ya amber-500
                    
                    return (
                      <g key={`middle-east-curved-path-${feature.id}`}>
                        <path
                          d={`M ${x1} ${y1} Q ${controlX} ${controlY} ${x2} ${y2}`}
                          stroke={strokeColor}
                          strokeWidth="6"
                          fill="none"
                          className="transition-all duration-1000 ease-in-out"
                          opacity="0.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          vectorEffect="non-scaling-stroke"
                        />
                      </g>
                    );
                    
                    return null;
                  })}
                </svg>

                {/* Feature Cards */}
                {section.features.map((feature, featureIndex) => {
                  // SAFETY CHECK: Position undefined olduğu halda default position ver
                  if (!feature.position || typeof feature.position.x === 'undefined' || typeof feature.position.y === 'undefined') {
                    console.warn(`⚠️ Orta Çağ Şərq Feature ${feature.id} has missing position data - skipping render`);
                    return null;
                  }
                  
                  const IconComponent = feature.icon;
                  const isUnlocked = hasXpReward(feature.id);
                  
                  // Orta Çağ Şərq - Sequential unlock sistemi
                  const isNextUnlockable = (() => {
                    if (isUnlocked) return false;
                    
                    // Orta Çağ unlock şərti: Bütün antik çağlar tamamlanmalı (30635 XP)
                    const hasRequiredXp = getTotalUserXp() >= 30635;
                    if (!hasRequiredXp) return false;
                    
                    // İlk kart (İslamın Yaranması) avtomatik açılacaq
                    if (feature.id === 'islam_rise') return true;
                    
                    // Digər kartlar üçün sequential unlock
                    const middleEastFeatures = MIDDLE_AGE_EAST_SECTIONS.flatMap(s => s.features.map(f => f.id));
                    const currentFeatureIndex = middleEastFeatures.indexOf(feature.id);
                    if (currentFeatureIndex === 0) return true;
                    
                    const previousFeatureId = middleEastFeatures[currentFeatureIndex - 1];
                    return hasXpReward(previousFeatureId);
                  })();
                  
                  return (
                    <div
                      key={feature.id}
                      onClick={() => {
                        console.log(`🌅 Orta Çağ Şərq kartı basıldı: ${feature.id}`, {
                          featureId: feature.id,
                          sectionId: section.id,
                          isUnlocked,
                          isNextUnlockable,
                          canClick: isUnlocked || isNextUnlockable
                        });
                        
                        if (isUnlocked || isNextUnlockable) {
                          handleFeatureClick(feature, section.id);
                        }
                      }}
                      className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-all duration-500 hover:scale-110"
                      style={{ 
                        left: `${feature.position.x}%`, 
                        top: `${feature.position.y}%`,
                        zIndex: isNextUnlockable ? 20 : 10
                      }}
                    >
                      {/* Feature Card - Orta Çağ Şərq sarımtıl tema */}
                      <div
                        className={`relative rounded-lg border-2 transition-all duration-500 ${
                          isNextUnlockable 
                            ? 'w-24 h-16 scale-[1.35] bg-gradient-to-br from-yellow-400 to-amber-500 border-yellow-300 shadow-2xl shadow-yellow-400/60'
                            : isUnlocked 
                            ? 'w-20 h-14 bg-gradient-to-br from-yellow-500 to-amber-600 border-yellow-400 shadow-xl shadow-yellow-500/40' 
                            : 'w-20 h-14 bg-gradient-to-br from-yellow-700 to-amber-800 border-yellow-600 shadow-lg opacity-70'
                        }`}
                      >
                        {/* Lock Overlay for Locked Cards - Antik Çin sistemi dəqiq kopyası */}
                        {!isUnlocked && !isNextUnlockable && (
                          <div className="absolute inset-0 rounded-lg flex items-center justify-center">
                            <div className="relative">
                              {/* Zincir Tasarımı - Çarpı Şekli */}
                              <div className="absolute inset-0 w-16 h-16 flex items-center justify-center">
                                {/* Dikey Zincir */}
                                <div className="absolute w-1 h-12 bg-gradient-to-b from-gray-400 to-gray-600 rounded-full shadow-sm"></div>
                                {/* Yatay Zincir */}
                                <div className="absolute h-1 w-12 bg-gradient-to-r from-gray-400 to-gray-600 rounded-full shadow-sm"></div>
                                {/* Zincir Halkaları */}
                                <div className="absolute -top-2 w-3 h-3 border-2 border-gray-500 rounded-full bg-gray-600"></div>
                                <div className="absolute -bottom-2 w-3 h-3 border-2 border-gray-500 rounded-full bg-gray-600"></div>
                                <div className="absolute -left-2 w-3 h-3 border-2 border-gray-500 rounded-full bg-gray-600"></div>
                                <div className="absolute -right-2 w-3 h-3 border-2 border-gray-500 rounded-full bg-gray-600"></div>
                              </div>
                              
                              {/* Ortada Ana Kilit */}
                              <div className="relative z-10 bg-gray-700 p-1 rounded-lg shadow-2xl">
                                {/* Kilit Gövdesi */}
                                <div className="w-8 h-6 bg-gradient-to-b from-gray-500 to-gray-700 rounded-sm border-2 border-gray-400 shadow-lg">
                                  <div className="w-full h-full bg-gradient-to-b from-gray-600 to-gray-800 rounded-sm"></div>
                                </div>
                                {/* Kilit Halka */}
                                <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 w-4 h-4 border-2 border-gray-400 rounded-full bg-transparent shadow-md"></div>
                                {/* Kilit Deliği */}
                                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-1 h-3 bg-gray-900 rounded-full"></div>
                                {/* Kilit Parlaklığı */}
                                <div className="absolute top-0 left-0 w-2 h-2 bg-gray-300 rounded-full opacity-60"></div>
                              </div>
                            </div>
                          </div>
                        )}
                        
                        {/* Next Unlockable Card Lock System - Sarımtıl tema */}
                        {!isUnlocked && isNextUnlockable && (
                          <div className="absolute inset-0 rounded-lg flex items-center justify-center">
                            <div className="relative">
                              {/* Zincir Tasarımı - Çarpı Şekli - Sarımtıl tonlar */}
                              <div className="absolute inset-0 w-16 h-16 flex items-center justify-center">
                                {/* Dikey Zincir - Sarımtıl tonlar */}
                                <div className="absolute w-1 h-12 bg-gradient-to-b from-yellow-400 to-amber-600 rounded-full shadow-sm"></div>
                                {/* Yatay Zincir - Sarımtıl tonlar */}
                                <div className="absolute h-1 w-12 bg-gradient-to-r from-yellow-400 to-amber-600 rounded-full shadow-sm"></div>
                                {/* Zincir Halkaları - Sarımtıl tonlar */}
                                <div className="absolute -top-2 w-3 h-3 border-2 border-yellow-500 rounded-full bg-amber-600"></div>
                                <div className="absolute -bottom-2 w-3 h-3 border-2 border-yellow-500 rounded-full bg-amber-600"></div>
                                <div className="absolute -left-2 w-3 h-3 border-2 border-yellow-500 rounded-full bg-amber-600"></div>
                                <div className="absolute -right-2 w-3 h-3 border-2 border-yellow-500 rounded-full bg-amber-600"></div>
                              </div>
                              
                              {/* Ortada Ana Kilit - Sarımtıl tema */}
                              <div className="relative z-10 bg-amber-700 p-1 rounded-lg shadow-2xl">
                                {/* Kilit Gövdesi */}
                                <div className="w-8 h-6 bg-gradient-to-b from-yellow-500 to-amber-700 rounded-sm border-2 border-yellow-400 shadow-lg">
                                  <div className="w-full h-full bg-gradient-to-b from-amber-600 to-amber-800 rounded-sm"></div>
                                </div>
                                {/* Kilit Halka */}
                                <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 w-4 h-4 border-2 border-yellow-400 rounded-full bg-transparent shadow-md"></div>
                                {/* Kilit Deliği */}
                                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-1 h-3 bg-amber-900 rounded-full"></div>
                                {/* Kilit Parlaklığı */}
                                <div className="absolute top-0 left-0 w-2 h-2 bg-yellow-300 rounded-full opacity-80"></div>
                              </div>
                            </div>
                          </div>
                        )}
                        
                        <div className="relative flex flex-col items-center justify-center h-full p-2 text-center">
                          <IconComponent className={`w-5 h-5 ${
                            isUnlocked 
                              ? 'text-yellow-100 drop-shadow-lg' 
                              : isNextUnlockable 
                              ? 'text-yellow-100 drop-shadow-lg' 
                              : 'text-stone-400'
                          }`} />
                        </div>

                        {/* Medieval East Card Glow Effect for Unlocked/Unlockable */}
                        {(isUnlocked || isNextUnlockable) && (
                          <>
                            <div className="absolute inset-0 rounded-lg bg-gradient-to-r from-yellow-500/20 via-yellow-600/20 to-yellow-700/20 animate-pulse"></div>
                            {isUnlocked && (
                              <div className="absolute -top-1 -right-1 w-5 h-5 bg-green-500 rounded-full flex items-center justify-center border-2 border-yellow-200 shadow-lg">
                                <span className="text-white text-xs font-bold">✓</span>
                              </div>
                            )}
                            {/* Next Unlockable Glow for Scale Effect */}
                            {isNextUnlockable && (
                              <div className="absolute inset-0 rounded-lg bg-gradient-to-r from-yellow-400/30 via-yellow-500/30 to-yellow-600/30 animate-pulse"></div>
                            )}
                          </>
                        )}

                        {/* XP Reward Badge - Database-dən gələn real XP - Bənövşəyi rəngdə */}
                        {isUnlocked && (() => {
                          const userFeature = userUnlockedFeatures?.find(uf => uf.featureId === feature.id);
                          return userFeature && userFeature.xpReward ? (
                            <div className="absolute -top-1 -left-1 z-30">
                              <div className="bg-purple-600 text-white px-1.5 py-0.5 rounded-md text-xs font-bold shadow-lg border border-purple-400">
                                +{userFeature.xpReward}
                              </div>
                            </div>
                          ) : null;
                        })()}
                      </div>

                      {/* Feature Name Tooltip - Scale aware */}
                      <div className={`
                        absolute top-full mt-2 left-1/2 transform -translate-x-1/2 px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-all duration-500
                        ${isUnlocked || isNextUnlockable ? 'bg-yellow-600 text-white' : 'bg-stone-700 text-stone-300'}
                      `}>
                        {feature.name}
                      </div>
                    </div>
                  );
              })}
              </div>
            </div>
            );
          })}
        </div>

        {/* Modal Component - Orta Çağ Şərq tema */}
        {isModalOpen && selectedFeature && selectedSection?.startsWith('middle-east-') && (
            <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
              <DialogContent className="max-w-2xl w-full h-auto p-0 bg-gradient-to-br from-yellow-900 to-amber-900 border-yellow-600 shadow-2xl">
                <div className="flex h-auto">
                  {/* Sol Kısım - Orta Çağ Şərq Card Visual */}
                  <div className="w-1/2 bg-gradient-to-br from-yellow-800 to-amber-800 flex items-center justify-center relative border-r border-yellow-600">
                    <div className="relative w-32 h-24">
                      {/* Card Background - Orta Çağ Şərq teması */}
                      <div className="absolute inset-0 rounded-lg border-2 border-yellow-500 shadow-2xl"
                           style={{
                             background: 'linear-gradient(135deg, #d97706 0%, #f59e0b 30%, #fbbf24 70%, #fcd34d 100%)'
                           }}>
                        {/* Center Icon */}
                        <div className="absolute inset-0 flex items-center justify-center">
                          <selectedFeature.icon className="w-14 h-14 drop-shadow-2xl filter brightness-110 text-yellow-100 opacity-100" />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Sağ Kısım - Orta Çağ Şərq Information */}
                  <div className="w-1/2 p-6 space-y-4 flex flex-col justify-center bg-yellow-900">
                    {/* Card Name */}
                    <h3 className="text-2xl font-bold text-center font-serif text-yellow-200">
                      {selectedFeature.name}
                    </h3>
                    
                    {/* Description */}
                    <p className="text-center leading-tight px-3 py-1 text-yellow-100" style={{ fontSize: '9px', lineHeight: '1.2' }}>
                      {selectedFeature.description}
                    </p>

                    {/* Cost and XP Reward */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-center space-x-2 text-lg font-bold rounded-lg p-3 bg-yellow-800">
                        <Coins className="w-5 h-5 text-yellow-400" />
                        <span className="text-yellow-300">{selectedFeature.cost}</span>
                        <span className="text-sm text-yellow-400">coin</span>
                      </div>

                      <div className="flex items-center justify-center space-x-2 text-lg font-bold rounded-lg p-3 bg-purple-600">
                        <Star className="w-5 h-5 text-purple-200" />
                        <span className="text-white">
                          +{selectedFeature.cost}
                        </span>
                        <span className="text-sm text-purple-200">XP</span>
                      </div>
                    </div>

                    {/* Action Button - Orta Çağ Şərq tema */}
                    {(() => {
                      const userFeature = userUnlockedFeatures?.find(uf => uf.featureId === selectedFeature.id);
                      const isAlreadyUnlocked = userFeature && userFeature.xpReward;
                      
                      if (isAlreadyUnlocked) {
                        return (
                          <div className="text-center space-y-2">
                            <div className="flex items-center justify-center space-x-2 text-green-400">
                              <Star className="w-5 h-5" />
                              <span className="font-bold">Kart Açıldı!</span>
                            </div>
                            <p className="text-yellow-400 text-sm">
                              Bu kartın faydalarından artıq yararlanırsınız
                            </p>
                          </div>
                        );
                      }
                      
                      return (
                        <>
                          <Button 
                            onClick={handleUnlockFeature}
                            disabled={isUnlocking || !user || (selectedFeature.cost > 0 && user.coins < selectedFeature.cost)}
                            className="w-full bg-gradient-to-r from-yellow-600 to-amber-600 hover:from-yellow-700 hover:to-amber-700 text-white font-bold py-3 rounded-lg shadow-lg transform transition hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {isUnlocking ? (
                              <>
                                <div className="w-4 h-4 mr-2 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                Açılıyor...
                              </>
                            ) : (
                              <>
                                <Star className="w-4 h-4 mr-2" />
                                Kartı Aç
                              </>
                            )}
                          </Button>
                          
                          <div className="text-center text-xs text-yellow-400">
                            Mevcut bakiye: <span className="text-yellow-400 font-bold">{user?.coins || 0}</span> coin
                          </div>
                        </>
                      );
                    })()}
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          )}
      </div>
    );
  }

  // Orta Çağ Qərb seçildiyi zaman - Orta Çağ Şərq ilə dəqiq eyni struktur, amma göy rəng sistemi
  if (selectedAge === 'middle-west' && !showGameMenu) {
    return (
      <div className="h-screen relative overflow-hidden w-full max-w-full mobile-no-horizontal-scroll">
        {/* Fixed Header with Progress - Orta Çağ Şərq kimi */}
        <div className="absolute top-0 left-0 right-0 z-30 h-16">
          <div className="flex items-center justify-between px-2 py-2 h-full">
            {/* Back Button - Orta çağ menyusuna dön */}
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => {
                console.log('🏰 ORTA ÇAĞ MENYUSUNA DÖNÜŞ - Oyun menyusuna dönülür');
                setSelectedAge(null);
                setShowMiddleCivilizations(false);
                setShowGameMenu(true);
              }}
              className="bg-blue-800/80 text-blue-100 border-blue-600 hover:bg-blue-700/80 p-2"
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>

            {/* XP and Coins Display - İkili XP Sistemi */}
            <div className="flex items-center space-x-2">
              {/* Ümumi XP (Heç vaxt sıfırlanmır) */}
              <div className="flex items-center space-x-1">
                <span className="text-purple-400 text-base">⭐</span>
                <span className="text-blue-100 font-bold text-xs">
                  {isRefreshing ? '...' : getTotalUserXp()}
                </span>
              </div>
              {/* Coins */}
              <div className="flex items-center space-x-1 mr-4">
                <Coins className={`w-3 h-3 text-yellow-400 ${isRefreshing ? 'animate-spin' : ''}`} />
                <span className="text-blue-100 font-bold text-xs">
                  {isRefreshing ? '...' : (user?.coins || 0)}
                </span>
              </div>
            </div>

            {/* Current Age Title and Progress - Orta Çağ Qərb progress dinamik */}
            <div className="flex items-center space-x-2">
              <h1 className="text-blue-100 font-bold text-xs whitespace-nowrap">
                Orta Çağ Qərb
              </h1>
              <div className="flex items-center space-x-1">
                <span className="text-blue-100 font-bold text-xs">
                  {getCurrentMiddleWestXp()}/16500
                </span>
                <div className="w-12 bg-stone-700/60 rounded-full h-1.5">
                  <div 
                    className="bg-gradient-to-r from-blue-700 to-sky-600 h-1.5 rounded-full transition-all duration-700"
                    style={{ 
                      width: `${Math.min((getCurrentMiddleWestXp() / 16500) * 100, 100)}%`
                    }}
                  ></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Scrollable Map Container - ORTA ÇAĞ ŞƏRQ İLƏ TAM EYNİ */}
        <div 
          className="h-full overflow-y-auto overflow-x-hidden w-full mobile-no-horizontal-scroll city-page-container"
          style={{ 
            scrollbarWidth: 'none',
            msOverflowStyle: 'none',
            touchAction: 'pan-y',
            overscrollBehavior: 'contain'
          }}
        >
          {MIDDLE_AGE_WEST_SECTIONS.map((section, sectionIndex) => {
            // Səhifə-spesifik göy tonlarda arxa plan rəngləri
            let sectionBgClass = '';
            let sectionTextClass = 'text-blue-100';

            switch(section.id) {
              case 'middle-west-1':
                sectionBgClass = 'bg-gradient-to-br from-blue-900 via-blue-700 to-indigo-800';
                break;
              case 'middle-west-2':
                sectionBgClass = 'bg-gradient-to-br from-sky-800 via-blue-600 to-cyan-700';
                break;
              case 'middle-west-3':
                sectionBgClass = 'bg-gradient-to-br from-indigo-900 via-blue-800 to-slate-700';
                break;
              case 'middle-west-4':
                sectionBgClass = 'bg-gradient-to-br from-blue-800 via-indigo-600 to-purple-700';
                break;
              case 'middle-west-5':
                sectionBgClass = 'bg-gradient-to-br from-cyan-800 via-sky-700 to-blue-800';
                break;
              default:
                sectionBgClass = 'bg-gradient-to-br from-blue-800 via-sky-700 to-blue-900';
            }
            
            return (
            <div
              key={section.id}
              className={`relative h-screen w-full max-w-full ${sectionBgClass} ${sectionTextClass}`}
              style={{
                // Middle West səhifələri üçün arxa plan şəkilləri
                ...(section.id === 'middle-west-1' && {
                  backgroundImage: `url(${middleWest1Background})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  backgroundRepeat: 'no-repeat'
                }),
                ...(section.id === 'middle-west-2' && {
                  backgroundImage: `url(${middleWest2Background})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  backgroundRepeat: 'no-repeat'
                }),
                ...(section.id === 'middle-west-3' && {
                  backgroundImage: `url(${middleWest3Background})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  backgroundRepeat: 'no-repeat'
                }),
                ...(section.id === 'middle-west-4' && {
                  backgroundImage: `url(${middleWest4Background})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  backgroundRepeat: 'no-repeat'
                }),
                ...(section.id === 'middle-west-5' && {
                  backgroundImage: `url(${middleWest5Background})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  backgroundRepeat: 'no-repeat'
                })
              }}
            >
              {/* Section Title - Hidden for cleaner look */}
              <div className="absolute top-8 left-1/2 transform -translate-x-1/2 text-center z-20 opacity-0">
                <h2 className="text-4xl font-bold font-serif mb-2">{section.title}</h2>
                <div className="w-32 h-1 bg-current opacity-50 mx-auto"></div>
              </div>

              {/* Feature Map Area - ORTA ÇAĞ ŞƏRQ İLƏ TAM EYNİ STRUKTURì */}
              <div className="relative w-full max-w-full h-full min-h-screen p-8 pt-24 overflow-hidden">
                
                {/* Feature Roads/Paths System - Orta Çağ Qərb üçün kavisli xətlər */}
                <svg 
                  className="absolute inset-0 w-full h-full pointer-events-none z-5" 
                  viewBox="0 0 100 100" 
                  preserveAspectRatio="none"
                  style={{ 
                    width: '100%', 
                    height: '100%',
                    left: 0,
                    top: 0
                  }}
                >
                  {/* Sequential Connecting Roads - Orta Çağ Qərb kartları arası bağlantılar */}
                  {section.features.map((feature, index) => {
                    if (index === 0) return null;
                    
                    const prevFeature = section.features[index - 1];
                    const isUnlocked = hasXpReward(feature.id);
                    const isPrevUnlocked = hasXpReward(prevFeature.id);
                    
                    // Kartların mərkəz koordinatları - transform-translate məsafəsini düzəldirəm
                    const x1 = prevFeature.position.x;
                    const y1 = prevFeature.position.y;
                    const x2 = feature.position.x;
                    const y2 = feature.position.y;
                    
                    const dx = x2 - x1;
                    const dy = y2 - y1;
                    const distance = Math.sqrt(dx * dx + dy * dy);
                    
                    // Kavisli xət üçün kontrol nöqtələri
                    const midX = (x1 + x2) / 2;
                    const midY = (y1 + y2) / 2;
                    
                    // Kavis gücü və yönü
                    const angle = Math.atan2(dy, dx);
                    const perpAngle = angle + Math.PI / 2;
                    const curveStrength = distance * 0.3; // Daha belirgin kavis
                    
                    // Alternativ kavis yönləri (daha dramatik)
                    const curveDirection = index % 2 === 0 ? 1 : -1;
                    const controlX = midX + Math.cos(perpAngle) * curveStrength * curveDirection;
                    const controlY = midY + Math.sin(perpAngle) * curveStrength * curveDirection;
                    
                    // Orta Çağ Qərb üçün göy tema xətt rəngi - Antik Çin sistemi kimi
                    const strokeColor = isPrevUnlocked ? "#FFFFFF" : "#3B82F6"; // Ağ və ya blue-500
                    
                    return (
                      <g key={`middle-west-curved-path-${feature.id}`}>
                        <path
                          d={`M ${x1} ${y1} Q ${controlX} ${controlY} ${x2} ${y2}`}
                          stroke={strokeColor}
                          strokeWidth="6"
                          fill="none"
                          className="transition-all duration-1000 ease-in-out"
                          opacity="0.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          vectorEffect="non-scaling-stroke"
                        />
                      </g>
                    );
                    
                    return null;
                  })}
                </svg>

                {/* Feature Cards */}
                {section.features.map((feature, featureIndex) => {
                  // SAFETY CHECK: Position undefined olduğu halda default position ver
                  if (!feature.position || typeof feature.position.x === 'undefined' || typeof feature.position.y === 'undefined') {
                    console.warn(`⚠️ Orta Çağ Qərb Feature ${feature.id} has missing position data - skipping render`);
                    return null;
                  }
                  
                  const IconComponent = feature.icon;
                  const isUnlocked = hasXpReward(feature.id);
                  
                  // Orta Çağ Qərb - Sequential unlock sistemi
                  const isNextUnlockable = (() => {
                    if (isUnlocked) return false;
                    
                    // Orta Çağ Qərb unlock şərti: Bütün çağlar + Orta Çağ Şərq tamamlanmalı (44635 XP)
                    const hasRequiredXp = getTotalUserXp() >= 44635;
                    if (!hasRequiredXp) return false;
                    
                    // İlk kart (Feodal sistem) avtomatik açılacaq
                    if (feature.id === 'christianity_official') return true;
                    
                    // Digər kartlar üçün sequential unlock
                    const middleWestFeatures = MIDDLE_AGE_WEST_SECTIONS.flatMap(s => s.features.map(f => f.id));
                    const currentFeatureIndex = middleWestFeatures.indexOf(feature.id);
                    if (currentFeatureIndex === 0) return true;
                    
                    const previousFeatureId = middleWestFeatures[currentFeatureIndex - 1];
                    return hasXpReward(previousFeatureId);
                  })();
                  
                  return (
                    <div
                      key={feature.id}
                      onClick={() => {
                        console.log(`⚔️ Orta Çağ Qərb kartı basıldı: ${feature.id}`, {
                          featureId: feature.id,
                          sectionId: section.id,
                          isUnlocked,
                          isNextUnlockable,
                          canClick: isUnlocked || isNextUnlockable
                        });
                        
                        if (isUnlocked || isNextUnlockable) {
                          handleFeatureClick(feature, section.id);
                        }
                      }}
                      className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-all duration-500 hover:scale-110"
                      style={{ 
                        left: `${feature.position.x}%`, 
                        top: `${feature.position.y}%`,
                        zIndex: isNextUnlockable ? 20 : 10
                      }}
                    >
                      {/* Feature Card - Orta Çağ Qərb göy tema */}
                      <div
                        className={`relative rounded-lg border-2 transition-all duration-500 ${
                          isNextUnlockable 
                            ? 'w-24 h-16 scale-[1.35] bg-gradient-to-br from-blue-400 to-sky-500 border-blue-300 shadow-2xl shadow-blue-400/60'
                            : isUnlocked 
                            ? 'w-20 h-14 bg-gradient-to-br from-blue-500 to-sky-600 border-blue-400 shadow-xl shadow-blue-500/40' 
                            : 'w-20 h-14 bg-gradient-to-br from-blue-700 to-sky-800 border-blue-600 shadow-lg opacity-70'
                        }`}
                      >
                        {/* Lock Overlay for Locked Cards - Antik Çin sistemi dəqiq kopyası */}
                        {!isUnlocked && !isNextUnlockable && (
                          <div className="absolute inset-0 rounded-lg flex items-center justify-center">
                            <div className="relative">
                              {/* Zincir Tasarımı - Çarpı Şekli */}
                              <div className="absolute inset-0 w-16 h-16 flex items-center justify-center">
                                {/* Dikey Zincir */}
                                <div className="absolute w-1 h-12 bg-gradient-to-b from-gray-400 to-gray-600 rounded-full shadow-sm"></div>
                                {/* Yatay Zincir */}
                                <div className="absolute h-1 w-12 bg-gradient-to-r from-gray-400 to-gray-600 rounded-full shadow-sm"></div>
                                {/* Zincir Halkaları */}
                                <div className="absolute -top-2 w-3 h-3 border-2 border-gray-500 rounded-full bg-gray-600"></div>
                                <div className="absolute -bottom-2 w-3 h-3 border-2 border-gray-500 rounded-full bg-gray-600"></div>
                                <div className="absolute -left-2 w-3 h-3 border-2 border-gray-500 rounded-full bg-gray-600"></div>
                                <div className="absolute -right-2 w-3 h-3 border-2 border-gray-500 rounded-full bg-gray-600"></div>
                              </div>
                              
                              {/* Ortada Ana Kilit */}
                              <div className="relative z-10 bg-gray-700 p-1 rounded-lg shadow-2xl">
                                {/* Kilit Gövdesi */}
                                <div className="w-8 h-6 bg-gradient-to-b from-gray-500 to-gray-700 rounded-sm border-2 border-gray-400 shadow-lg">
                                  <div className="w-full h-full bg-gradient-to-b from-gray-600 to-gray-800 rounded-sm"></div>
                                </div>
                                {/* Kilit Halka */}
                                <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 w-4 h-4 border-2 border-gray-400 rounded-full bg-transparent shadow-md"></div>
                                {/* Kilit Deliği */}
                                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-1 h-3 bg-gray-900 rounded-full"></div>
                                {/* Kilit Parlaklığı */}
                                <div className="absolute top-0 left-0 w-2 h-2 bg-gray-300 rounded-full opacity-60"></div>
                              </div>
                            </div>
                          </div>
                        )}
                        
                        {/* Next Unlockable Card Lock System - Göy tema */}
                        {!isUnlocked && isNextUnlockable && (
                          <div className="absolute inset-0 rounded-lg flex items-center justify-center">
                            <div className="relative">
                              {/* Zincir Tasarımı - Çarpı Şekli - Göy tonlar */}
                              <div className="absolute inset-0 w-16 h-16 flex items-center justify-center">
                                {/* Dikey Zincir - Göy tonlar */}
                                <div className="absolute w-1 h-12 bg-gradient-to-b from-blue-400 to-sky-600 rounded-full shadow-sm"></div>
                                {/* Yatay Zincir - Göy tonlar */}
                                <div className="absolute h-1 w-12 bg-gradient-to-r from-blue-400 to-sky-600 rounded-full shadow-sm"></div>
                                {/* Zincir Halkaları - Göy tonlar */}
                                <div className="absolute -top-2 w-3 h-3 border-2 border-blue-500 rounded-full bg-sky-600"></div>
                                <div className="absolute -bottom-2 w-3 h-3 border-2 border-blue-500 rounded-full bg-sky-600"></div>
                                <div className="absolute -left-2 w-3 h-3 border-2 border-blue-500 rounded-full bg-sky-600"></div>
                                <div className="absolute -right-2 w-3 h-3 border-2 border-blue-500 rounded-full bg-sky-600"></div>
                              </div>
                              
                              {/* Ortada Ana Kilit - Göy tema */}
                              <div className="relative z-10 bg-sky-700 p-1 rounded-lg shadow-2xl">
                                {/* Kilit Gövdesi */}
                                <div className="w-8 h-6 bg-gradient-to-b from-blue-500 to-sky-700 rounded-sm border-2 border-blue-400 shadow-lg">
                                  <div className="w-full h-full bg-gradient-to-b from-sky-600 to-sky-800 rounded-sm"></div>
                                </div>
                                {/* Kilit Halka */}
                                <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 w-4 h-4 border-2 border-blue-400 rounded-full bg-transparent shadow-md"></div>
                                {/* Kilit Deliği */}
                                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-1 h-3 bg-sky-900 rounded-full"></div>
                                {/* Kilit Parlaklığı */}
                                <div className="absolute top-0 left-0 w-2 h-2 bg-blue-300 rounded-full opacity-80"></div>
                              </div>
                            </div>
                          </div>
                        )}
                        
                        <div className="relative flex flex-col items-center justify-center h-full p-2 text-center">
                          <IconComponent className={`w-5 h-5 ${
                            isUnlocked 
                              ? 'text-blue-100 drop-shadow-lg' 
                              : isNextUnlockable 
                              ? 'text-blue-100 drop-shadow-lg' 
                              : 'text-stone-400'
                          }`} />
                        </div>

                        {/* Medieval West Card Glow Effect for Unlocked/Unlockable */}
                        {(isUnlocked || isNextUnlockable) && (
                          <>
                            <div className="absolute inset-0 rounded-lg bg-gradient-to-r from-blue-500/20 via-blue-600/20 to-blue-700/20 animate-pulse"></div>
                            {isUnlocked && (
                              <div className="absolute -top-1 -right-1 w-5 h-5 bg-green-500 rounded-full flex items-center justify-center border-2 border-blue-200 shadow-lg">
                                <span className="text-white text-xs font-bold">✓</span>
                              </div>
                            )}
                            {/* Next Unlockable Glow for Scale Effect */}
                            {isNextUnlockable && (
                              <div className="absolute inset-0 rounded-lg bg-gradient-to-r from-blue-400/30 via-blue-500/30 to-blue-600/30 animate-pulse"></div>
                            )}
                          </>
                        )}

                        {/* XP Reward Badge - Database-dən gələn real XP - Bənövşəyi rəngdə */}
                        {isUnlocked && (() => {
                          const userFeature = userUnlockedFeatures?.find(uf => uf.featureId === feature.id);
                          return userFeature && userFeature.xpReward ? (
                            <div className="absolute -top-1 -left-1 z-30">
                              <div className="bg-purple-600 text-white px-1.5 py-0.5 rounded-md text-xs font-bold shadow-lg border border-purple-400">
                                +{userFeature.xpReward}
                              </div>
                            </div>
                          ) : null;
                        })()}
                      </div>

                      {/* Feature Name Tooltip - Scale aware */}
                      <div className={`
                        absolute top-full mt-2 left-1/2 transform -translate-x-1/2 px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-all duration-500
                        ${isUnlocked || isNextUnlockable ? 'bg-blue-600 text-white' : 'bg-stone-700 text-stone-300'}
                      `}>
                        {feature.name}
                      </div>
                    </div>
                  );
              })}
              </div>
            </div>
            );
          })}
        </div>

        {/* Modal Component - Orta Çağ Qərb tema - ORTA ÇAĞ ŞƏRQ İLƏ TAM EYNİ STRUKTUR */}
        {isModalOpen && selectedFeature && selectedSection?.startsWith('middle-west-') && (
            <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
              <DialogContent className="max-w-2xl w-full h-auto p-0 bg-gradient-to-br from-blue-900 to-sky-900 border-blue-600 shadow-2xl">
                <div className="flex h-auto">
                  {/* Sol Kısım - Orta Çağ Qərb Card Visual */}
                  <div className="w-1/2 bg-gradient-to-br from-blue-800 to-sky-800 flex items-center justify-center relative border-r border-blue-600">
                    <div className="relative w-32 h-24">
                      {/* Card Background - Orta Çağ Qərb teması */}
                      <div className="absolute inset-0 rounded-lg border-2 border-blue-500 shadow-2xl"
                           style={{
                             background: 'linear-gradient(135deg, #1e40af 0%, #3b82f6 30%, #60a5fa 70%, #93c5fd 100%)'
                           }}>
                        {/* Center Icon */}
                        <div className="absolute inset-0 flex items-center justify-center">
                          <selectedFeature.icon className="w-14 h-14 drop-shadow-2xl filter brightness-110 text-blue-100 opacity-100" />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Sağ Kısım - Orta Çağ Qərb Information */}
                  <div className="w-1/2 p-6 space-y-4 flex flex-col justify-center bg-blue-900">
                    {/* Card Name */}
                    <h3 className="text-2xl font-bold text-center font-serif text-blue-200">
                      {selectedFeature.name}
                    </h3>
                    
                    {/* Description */}
                    <p className="text-center leading-tight px-3 py-1 text-blue-100" style={{ fontSize: '9px', lineHeight: '1.2' }}>
                      {selectedFeature.description}
                    </p>

                    {/* Cost and XP Reward */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-center space-x-2 text-lg font-bold rounded-lg p-3 bg-blue-800">
                        <Coins className="w-5 h-5 text-yellow-400" />
                        <span className="text-blue-300">{selectedFeature.cost}</span>
                        <span className="text-sm text-blue-400">coin</span>
                      </div>

                      <div className="flex items-center justify-center space-x-2 text-lg font-bold rounded-lg p-3" style={{ backgroundColor: '#8B5CF6' }}>
                        <Star className="w-5 h-5 text-white" />
                        <span className="text-white">
                          +{selectedFeature.cost}
                        </span>
                        <span className="text-sm text-purple-100">XP</span>
                      </div>
                    </div>

                    {/* Action Button - Orta Çağ Qərb tema */}
                    {(() => {
                      const userFeature = userUnlockedFeatures?.find(uf => uf.featureId === selectedFeature.id);
                      const isAlreadyUnlocked = userFeature && userFeature.xpReward;
                      
                      if (isAlreadyUnlocked) {
                        return (
                          <div className="text-center space-y-2">
                            <div className="flex items-center justify-center space-x-2 text-green-400">
                              <Star className="w-5 h-5" />
                              <span className="font-bold">Kart Açıldı!</span>
                            </div>
                            <p className="text-blue-400 text-sm">
                              Bu kartın faydalarından artıq yararlanırsınız
                            </p>
                          </div>
                        );
                      }
                      
                      return (
                        <>
                          <Button 
                            onClick={handleUnlockFeature}
                            disabled={isUnlocking || !user || (selectedFeature.cost > 0 && user.coins < selectedFeature.cost)}
                            className="w-full bg-gradient-to-r from-blue-600 to-sky-600 hover:from-blue-700 hover:to-sky-700 text-white font-bold py-3 rounded-lg shadow-lg transform transition hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {isUnlocking ? (
                              <>
                                <div className="w-4 h-4 mr-2 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                Açılıyor...
                              </>
                            ) : (
                              <>
                                <Star className="w-4 h-4 mr-2" />
                                Kartı Aç
                              </>
                            )}
                          </Button>
                          
                          <div className="text-center text-xs text-blue-400">
                            Mevcut bakiye: <span className="text-blue-400 font-bold">{user?.coins || 0}</span> coin
                          </div>
                        </>
                      );
                    })()}
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          )}
      </div>
    );
  }

  // Rönesans seçildiyi zaman - Orta Çağ sistemləri ilə eyni struktur, Florence qırmızısı tema
  if (selectedAge === 'renaissance' && !showGameMenu) {
    return (
      <div className="h-screen relative overflow-hidden w-full max-w-full mobile-no-horizontal-scroll">
        {/* Fixed Header with Progress - Renaissance Temaları */}
        <div className="absolute top-0 left-0 right-0 z-30 h-16">
          <div className="flex items-center justify-between px-2 py-2 h-full">
            {/* Back Button - Oyun menyusuna dön */}
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => {
                console.log('🎨 RÖNESANS: Oyun menyusuna dönüş');
                setSelectedAge(null);
                setShowGameMenu(true);
              }}
              className="bg-red-800/80 text-red-100 border-red-600 hover:bg-red-700/80 p-2"
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>

            {/* XP and Coins Display - İkili XP Sistemi */}
            <div className="flex items-center space-x-2">
              {/* Ümumi XP (Heç vaxt sıfırlanmır) */}
              <div className="flex items-center space-x-1">
                <span className="text-purple-400 text-base">⭐</span>
                <span className="text-red-100 font-bold text-xs">
                  {isRefreshing ? '...' : getTotalUserXp()}
                </span>
              </div>
              {/* Coins */}
              <div className="flex items-center space-x-1 mr-4">
                <Coins className={`w-3 h-3 text-yellow-400 ${isRefreshing ? 'animate-spin' : ''}`} />
                <span className="text-red-100 font-bold text-xs">
                  {isRefreshing ? '...' : (user?.coins || 0)}
                </span>
              </div>
            </div>

            {/* Current Age Title and Progress - Rönesans progress dinamik */}
            <div className="flex items-center space-x-2">
              <h1 className="text-red-100 font-bold text-xs whitespace-nowrap">
                Rönesans
              </h1>
              <div className="flex items-center space-x-1">
                <span className="text-red-100 font-bold text-xs">
                  {getCurrentRenaissanceXp()}/{getRenaissanceMaxXp()}
                </span>
                <div className="w-12 bg-stone-700/60 rounded-full h-1.5">
                  <div 
                    className="bg-gradient-to-r from-red-700 to-rose-600 h-1.5 rounded-full transition-all duration-700"
                    style={{ 
                      width: `${Math.min(100, (getCurrentRenaissanceXp() / getRenaissanceMaxXp()) * 100)}%` 
                    }}
                  ></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Scrollable Renaissance Sections */}
        <div className="h-screen overflow-y-auto overflow-x-hidden">
          {RENAISSANCE_SECTIONS.map((section, index) => {
            const sectionStyle = "h-screen w-full max-w-full relative flex items-center justify-center";
            
            return (
              <div key={section.id} className={sectionStyle}
                   style={{
                     background: 'linear-gradient(135deg, #b91c1c 0%, #dc2626 30%, #ef4444 70%, #f87171 100%)',
                     // Renaissance səhifələri üçün arxa plan şəkilləri
                     ...(section.id === 'renaissance-1' && {
                       backgroundImage: `url(${renaissance1Background})`,
                       backgroundSize: 'cover',
                       backgroundPosition: 'center',
                       backgroundRepeat: 'no-repeat'
                     }),
                     ...(section.id === 'renaissance-2' && {
                       backgroundImage: `url(${renaissance2Background})`,
                       backgroundSize: 'cover',
                       backgroundPosition: 'center',
                       backgroundRepeat: 'no-repeat'
                     }),
                     ...(section.id === 'renaissance-3' && {
                       backgroundImage: `url(${renaissance3Background})`,
                       backgroundSize: 'cover',
                       backgroundPosition: 'center',
                       backgroundRepeat: 'no-repeat'
                     }),
                     ...(section.id === 'renaissance-4' && {
                       backgroundImage: `url(${renaissance4Background})`,
                       backgroundSize: 'cover',
                       backgroundPosition: 'center',
                       backgroundRepeat: 'no-repeat'
                     }),
                     ...(section.id === 'renaissance-5' && {
                       backgroundImage: `url(${renaissance5Background})`,
                       backgroundSize: 'cover',
                       backgroundPosition: 'center',
                       backgroundRepeat: 'no-repeat'
                     })
                   }}>
                
                {/* Feature Roads/Paths System - Rönesans üçün kavisli xətlər */}
                <svg 
                  className="absolute inset-0 w-full h-full pointer-events-none z-5" 
                  viewBox="0 0 100 100" 
                  preserveAspectRatio="none"
                  style={{ 
                    width: '100%', 
                    height: '100%',
                    left: 0,
                    top: 0
                  }}
                >
                  {/* Sequential Connecting Roads - Renaissance kartları arası bağlantılar */}
                  {section.features.map((feature, index) => {
                    if (index === 0) return null;
                    
                    const prevFeature = section.features[index - 1];
                    const isUnlocked = hasXpReward(feature.id);
                    const isPrevUnlocked = hasXpReward(prevFeature.id);
                    
                    // Kartların mərkəz koordinatları - transform-translate məsafəsini düzəldirəm
                    const x1 = prevFeature.position.x;
                    const y1 = prevFeature.position.y;
                    const x2 = feature.position.x;
                    const y2 = feature.position.y;
                    
                    const dx = x2 - x1;
                    const dy = y2 - y1;
                    const distance = Math.sqrt(dx * dx + dy * dy);
                    
                    // Kavisli xət üçün kontrol nöqtələri
                    const midX = (x1 + x2) / 2;
                    const midY = (y1 + y2) / 2;
                    
                    // Kavis gücü və yönü
                    const angle = Math.atan2(dy, dx);
                    const perpAngle = angle + Math.PI / 2;
                    const curveStrength = distance * 0.3; // Daha belirgin kavis
                    
                    // Alternativ kavis yönləri (daha dramatik)
                    const curveDirection = index % 2 === 0 ? 1 : -1;
                    const controlX = midX + Math.cos(perpAngle) * curveStrength * curveDirection;
                    const controlY = midY + Math.sin(perpAngle) * curveStrength * curveDirection;
                    
                    // Renaissance üçün qırmızı tema xətt rəngi - Orta Çağ Şərq sistemi kimi
                    const strokeColor = isPrevUnlocked ? "#FFFFFF" : "#DC2626"; // Ağ və ya qırmızı
                    
                    return (
                      <g key={`renaissance-curved-path-${feature.id}`}>
                        <path
                          d={`M ${x1} ${y1} Q ${controlX} ${controlY} ${x2} ${y2}`}
                          stroke={strokeColor}
                          strokeWidth="6"
                          fill="none"
                          className="transition-all duration-1000 ease-in-out"
                          opacity="0.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          vectorEffect="non-scaling-stroke"
                        />
                      </g>
                    );
                    
                    return null;
                  })}
                </svg>

                {/* Feature Cards Grid */}
                <div className="relative z-20 w-full h-full p-8">
                  {section.features.map((feature, i) => {
                    if (!feature.position) {
                      console.warn(`⚠️ Renaissance Feature ${feature.id} has missing position data - skipping render`);
                      return null;
                    }

                    const IconComponent = feature.icon;
                    const isUnlocked = hasXpReward(feature.id);
                    
                    // Renaissance - Sequential unlock sistemi
                    const isNextUnlockable = (() => {
                      if (isUnlocked) return false;
                      
                      // Renaissance unlock şərti: Bütün Orta çağlar tamamlanmalı (58635 XP)
                      const hasRequiredXp = getTotalUserXp() >= 58635;
                      if (!hasRequiredXp) return false;
                      
                      // İlk kart (Şəhər Dövlətləri) avtomatik açılacaq
                      if (feature.id === 'city_states') return true;
                      
                      // Digər kartlar üçün sequential unlock
                      const renaissanceFeatures = RENAISSANCE_SECTIONS.flatMap(s => s.features.map(f => f.id));
                      const currentFeatureIndex = renaissanceFeatures.indexOf(feature.id);
                      if (currentFeatureIndex === 0) return true;
                      
                      const previousFeatureId = renaissanceFeatures[currentFeatureIndex - 1];
                      return hasXpReward(previousFeatureId);
                    })();

                    return (
                      <div
                        key={feature.id}
                        className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-all duration-500 hover:scale-110"
                        style={{ 
                          left: `${feature.position.x}%`, 
                          top: `${feature.position.y}%`,
                          zIndex: isNextUnlockable ? 20 : 10
                        }}
                        onClick={() => {
                          console.log(`🎨 Renaissance kartı basıldı: ${feature.id}`, {
                            featureId: feature.id,
                            sectionId: section.id,
                            isUnlocked,
                            isNextUnlockable,
                            canClick: isUnlocked || isNextUnlockable
                          });
                          
                          if (isUnlocked || isNextUnlockable) {
                            handleFeatureClick(feature, section.id);
                          }
                        }}
                      >
                      <div
                        className={`relative rounded-lg border-2 transition-all duration-500 ${
                          isNextUnlockable 
                            ? 'w-24 h-16 scale-[1.35] bg-gradient-to-br from-red-400 to-rose-500 border-red-300 shadow-2xl shadow-red-400/60'
                            : isUnlocked 
                            ? 'w-20 h-14 bg-gradient-to-br from-red-500 to-rose-600 border-red-400 shadow-xl shadow-red-500/40' 
                            : 'w-20 h-14 bg-gradient-to-br from-red-700 to-rose-800 border-red-600 shadow-lg opacity-70'
                        }`}
                      >
                          
                          {/* Lock Overlay for Locked Cards - Orta Çağ Şərq sistemi dəqiq kopyası */}
                          {!isUnlocked && !isNextUnlockable && (
                            <div className="absolute inset-0 rounded-lg flex items-center justify-center">
                              <div className="relative">
                                {/* Zincir Tasarımı - Çarpı Şekli */}
                                <div className="absolute inset-0 w-16 h-16 flex items-center justify-center">
                                  {/* Dikey Zincir */}
                                  <div className="absolute w-1 h-12 bg-gradient-to-b from-gray-400 to-gray-600 rounded-full shadow-sm"></div>
                                  {/* Yatay Zincir */}
                                  <div className="absolute h-1 w-12 bg-gradient-to-r from-gray-400 to-gray-600 rounded-full shadow-sm"></div>
                                  {/* Zincir Halkaları */}
                                  <div className="absolute -top-2 w-3 h-3 border-2 border-gray-500 rounded-full bg-gray-600"></div>
                                  <div className="absolute -bottom-2 w-3 h-3 border-2 border-gray-500 rounded-full bg-gray-600"></div>
                                  <div className="absolute -left-2 w-3 h-3 border-2 border-gray-500 rounded-full bg-gray-600"></div>
                                  <div className="absolute -right-2 w-3 h-3 border-2 border-gray-500 rounded-full bg-gray-600"></div>
                                </div>
                                
                                {/* Ortada Ana Kilit */}
                                <div className="relative z-10 bg-gray-700 p-1 rounded-lg shadow-2xl">
                                  {/* Kilit Gövdesi */}
                                  <div className="w-8 h-6 bg-gradient-to-b from-gray-500 to-gray-700 rounded-sm border-2 border-gray-400 shadow-lg">
                                    <div className="w-full h-full bg-gradient-to-b from-gray-600 to-gray-800 rounded-sm"></div>
                                  </div>
                                  {/* Kilit Halka */}
                                  <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 w-4 h-4 border-2 border-gray-400 rounded-full bg-transparent shadow-md"></div>
                                  {/* Kilit Deliği */}
                                  <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-1 h-3 bg-gray-900 rounded-full"></div>
                                  {/* Kilit Parlaklığı */}
                                  <div className="absolute top-0 left-0 w-2 h-2 bg-gray-300 rounded-full opacity-60"></div>
                                </div>
                              </div>
                            </div>
                          )}
                          
                          {/* Next Unlockable Card Lock System - Qırmızı tema */}
                          {!isUnlocked && isNextUnlockable && (
                            <div className="absolute inset-0 rounded-lg flex items-center justify-center">
                              <div className="relative">
                                {/* Zincir Tasarımı - Çarpı Şekli - Qırmızı tonlar */}
                                <div className="absolute inset-0 w-16 h-16 flex items-center justify-center">
                                  {/* Dikey Zincir - Qırmızı tonlar */}
                                  <div className="absolute w-1 h-12 bg-gradient-to-b from-red-400 to-rose-600 rounded-full shadow-sm"></div>
                                  {/* Yatay Zincir - Qırmızı tonlar */}
                                  <div className="absolute h-1 w-12 bg-gradient-to-r from-red-400 to-rose-600 rounded-full shadow-sm"></div>
                                  {/* Zincir Halkaları - Qırmızı tonlar */}
                                  <div className="absolute -top-2 w-3 h-3 border-2 border-red-500 rounded-full bg-rose-600"></div>
                                  <div className="absolute -bottom-2 w-3 h-3 border-2 border-red-500 rounded-full bg-rose-600"></div>
                                  <div className="absolute -left-2 w-3 h-3 border-2 border-red-500 rounded-full bg-rose-600"></div>
                                  <div className="absolute -right-2 w-3 h-3 border-2 border-red-500 rounded-full bg-rose-600"></div>
                                </div>
                                
                                {/* Ortada Ana Kilit - Qırmızı tema */}
                                <div className="relative z-10 bg-rose-700 p-1 rounded-lg shadow-2xl">
                                  {/* Kilit Gövdesi */}
                                  <div className="w-8 h-6 bg-gradient-to-b from-red-500 to-rose-700 rounded-sm border-2 border-red-400 shadow-lg">
                                    <div className="w-full h-full bg-gradient-to-b from-rose-600 to-rose-800 rounded-sm"></div>
                                  </div>
                                  {/* Kilit Halka */}
                                  <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 w-4 h-4 border-2 border-red-400 rounded-full bg-transparent shadow-md"></div>
                                  {/* Kilit Deliği */}
                                  <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-1 h-3 bg-rose-900 rounded-full"></div>
                                  {/* Kilit Parlaklığı */}
                                  <div className="absolute top-0 left-0 w-2 h-2 bg-red-300 rounded-full opacity-80"></div>
                                </div>
                              </div>
                            </div>
                          )}
                          
                        <div className="relative flex flex-col items-center justify-center h-full p-2 text-center">
                          <IconComponent className={`w-5 h-5 ${
                            isUnlocked 
                              ? 'text-red-100 drop-shadow-lg' 
                              : isNextUnlockable 
                              ? 'text-red-100 drop-shadow-lg' 
                              : 'text-stone-400'
                          }`} />
                        </div>

                        {/* Renaissance Card Glow Effect for Unlocked/Unlockable */}
                        {(isUnlocked || isNextUnlockable) && (
                          <>
                            <div className="absolute inset-0 rounded-lg bg-gradient-to-r from-red-500/20 via-red-600/20 to-red-700/20 animate-pulse"></div>
                            {isUnlocked && (
                              <div className="absolute -top-1 -right-1 w-5 h-5 bg-green-500 rounded-full flex items-center justify-center border-2 border-red-200 shadow-lg">
                                <span className="text-white text-xs font-bold">✓</span>
                              </div>
                            )}
                            {/* Next Unlockable Glow for Scale Effect */}
                            {isNextUnlockable && (
                              <div className="absolute inset-0 rounded-lg bg-gradient-to-r from-red-400/30 via-red-500/30 to-red-600/30 animate-pulse"></div>
                            )}
                          </>
                        )}

                        {/* XP Reward Badge - Database-dən gələn real XP - Bənövşəyi rəngdə */}
                        {isUnlocked && (() => {
                          const userFeature = userUnlockedFeatures?.find(uf => uf.featureId === feature.id);
                          return userFeature && userFeature.xpReward ? (
                            <div className="absolute -top-1 -left-1 z-30">
                              <div className="bg-purple-600 text-white px-1.5 py-0.5 rounded-md text-xs font-bold shadow-lg border border-purple-400">
                                +{userFeature.xpReward}
                              </div>
                            </div>
                          ) : null;
                        })()}
                      </div>

                      {/* Feature Name Tooltip - Scale aware */}
                      <div className={`
                        absolute top-full mt-2 left-1/2 transform -translate-x-1/2 px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-all duration-500
                        ${isUnlocked || isNextUnlockable ? 'bg-red-600 text-white' : 'bg-stone-700 text-stone-300'}
                      `}>
                        {feature.name}
                      </div>
                    </div>
                    );
                })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Modal Component - Renaissance tema */}
        {isModalOpen && selectedFeature && selectedSection?.startsWith('renaissance-') && (
            <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
              <DialogContent className="max-w-2xl w-full h-auto p-0 bg-gradient-to-br from-red-900 to-rose-900 border-red-600 shadow-2xl">
                <div className="flex h-auto">
                  {/* Sol Kısım - Renaissance Card Visual */}
                  <div className="w-1/2 bg-gradient-to-br from-red-800 to-rose-800 flex items-center justify-center relative border-r border-red-600">
                    <div className="relative w-32 h-24">
                      {/* Card Background - Renaissance teması */}
                      <div className="absolute inset-0 rounded-lg border-2 border-red-500 shadow-2xl"
                           style={{
                             background: 'linear-gradient(135deg, #b91c1c 0%, #dc2626 30%, #ef4444 70%, #f87171 100%)'
                           }}>
                        {/* Center Icon */}
                        <div className="absolute inset-0 flex items-center justify-center">
                          <selectedFeature.icon className="w-14 h-14 drop-shadow-2xl filter brightness-110 text-red-100 opacity-100" />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Sağ Kısım - Renaissance Information */}
                  <div className="w-1/2 p-6 space-y-4 flex flex-col justify-center bg-red-900">
                    {/* Card Name */}
                    <h3 className="text-2xl font-bold text-center font-serif text-red-200">
                      {selectedFeature.name}
                    </h3>
                    
                    {/* Description */}
                    <p className="text-center leading-tight px-3 py-1 text-red-100" style={{ fontSize: '9px', lineHeight: '1.2' }}>
                      {selectedFeature.description}
                    </p>

                    {/* Cost and XP Reward - Renaissance +100 XP bonus */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-center space-x-2 text-lg font-bold rounded-lg p-3 bg-red-800">
                        <Coins className="w-5 h-5 text-red-400" />
                        <span className="text-red-300">{selectedFeature.cost}</span>
                        <span className="text-sm text-red-400">coin</span>
                      </div>

                      <div className="flex items-center justify-center space-x-2 text-lg font-bold rounded-lg p-3 bg-purple-600">
                        <Star className="w-5 h-5 text-purple-200" />
                        <span className="text-white">
                          +{selectedFeature.cost}
                        </span>
                        <span className="text-sm text-purple-200">XP</span>
                      </div>
                    </div>

                    {/* Action Button - Renaissance tema */}
                    {(() => {
                      const userFeature = userUnlockedFeatures?.find(uf => uf.featureId === selectedFeature.id);
                      const isAlreadyUnlocked = userFeature && userFeature.xpReward;
                      
                      if (isAlreadyUnlocked) {
                        return (
                          <div className="text-center space-y-2">
                            <div className="flex items-center justify-center space-x-2 text-green-400">
                              <Star className="w-5 h-5" />
                              <span className="font-bold">Kart Açıldı!</span>
                            </div>
                            <p className="text-red-400 text-sm">
                              Bu kartın faydalarından artıq yararlanırsınız
                            </p>
                          </div>
                        );
                      }
                      
                      return (
                        <>
                          <Button 
                            onClick={handleUnlockFeature}
                            disabled={isUnlocking || !user || (selectedFeature.cost > 0 && user.coins < selectedFeature.cost)}
                            className="w-full bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 text-white font-bold py-3 rounded-lg shadow-lg transform transition hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {isUnlocking ? (
                              <>
                                <div className="w-4 h-4 mr-2 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                Açılıyor...
                              </>
                            ) : (
                              <>
                                <Star className="w-4 h-4 mr-2" />
                                Kartı Aç
                              </>
                            )}
                          </Button>
                          
                          <div className="text-center text-xs text-red-400">
                            Mevcut bakiye: <span className="text-red-400 font-bold">{user?.coins || 0}</span> coin
                          </div>
                        </>
                      );
                    })()}
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          )}
      </div>
    );
  }

  // Modern Çağ seçildiyi zaman - Rönesans sistemləri ilə eyni struktur
  if (selectedAge === 'modern' && !showGameMenu) {
    return (
      <div className="h-screen relative overflow-hidden w-full max-w-full mobile-no-horizontal-scroll">
        {/* Fixed Header with Progress - Modern Age Temaları */}
        <div className="absolute top-0 left-0 right-0 z-30 h-16">
          <div className="flex items-center justify-between px-2 py-2 h-full">
            {/* Back Button - Oyun menyusuna dön */}
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => {
                console.log('🏭 MODERN ÇAĞ: Oyun menyusuna dönüş');
                setSelectedAge(null);
                setShowGameMenu(true);
              }}
              className="bg-blue-800/80 text-blue-100 border-blue-600 hover:bg-blue-700/80 p-2"
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>

            {/* XP and Coins Display - İkili XP Sistemi */}
            <div className="flex items-center space-x-2">
              {/* Ümumi XP (Heç vaxt sıfırlanmır) */}
              <div className="flex items-center space-x-1">
                <span className="text-purple-400 text-base">⭐</span>
                <span className="text-blue-100 font-bold text-xs">
                  {isRefreshing ? '...' : getTotalUserXp()}
                </span>
              </div>
              {/* Coins */}
              <div className="flex items-center space-x-1 mr-4">
                <Coins className={`w-3 h-3 text-yellow-400 ${isRefreshing ? 'animate-spin' : ''}`} />
                <span className="text-blue-100 font-bold text-xs">
                  {isRefreshing ? '...' : (user?.coins || 0)}
                </span>
              </div>
            </div>

            {/* Current Age Title and Progress - Modern Age progress dinamik */}
            <div className="flex items-center space-x-2">
              <h1 className="text-blue-100 font-bold text-xs whitespace-nowrap">
                Modern Çağ
              </h1>
              <div className="flex items-center space-x-1">
                <span className="text-blue-100 font-bold text-xs">
                  {getCurrentModernAgeXp()}/{getModernAgeMaxXp()}
                </span>
                <div className="w-12 bg-blue-700/60 rounded-full h-1.5">
                  <div 
                    className="bg-gradient-to-r from-blue-600 to-blue-400 h-1.5 rounded-full transition-all duration-700"
                    style={{ 
                      width: `${Math.min(100, (getCurrentModernAgeXp() / getModernAgeMaxXp()) * 100)}%` 
                    }}
                  ></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Scrollable Modern Sections */}
        <div className="h-screen overflow-y-auto overflow-x-hidden">
          {MODERN_AGE_SECTIONS.map((section, index) => {
            const sectionStyle = "h-screen w-full max-w-full relative flex items-center justify-center";
            
            return (
              <div key={section.id} className={sectionStyle}
                   style={{
                     background: section.id === 'modern-1' 
                       ? `linear-gradient(rgba(30, 58, 138, 0.6), rgba(59, 130, 246, 0.6)), url('${modernIndustrialBackground}') center/cover`
                       : section.id === 'modern-2'
                       ? `linear-gradient(rgba(30, 58, 138, 0.6), rgba(59, 130, 246, 0.6)), url('${modernWarBackground}') center/cover`
                       : section.id === 'modern-3'
                       ? `linear-gradient(rgba(30, 58, 138, 0.6), rgba(59, 130, 246, 0.6)), url('${modernSpaceBackground}') center/cover`
                       : section.id === 'modern-4'
                       ? `linear-gradient(rgba(30, 58, 138, 0.6), rgba(59, 130, 246, 0.6)), url('${modernCityBackground}') center/cover`
                       : section.id === 'modern-5'
                       ? `linear-gradient(rgba(30, 58, 138, 0.6), rgba(59, 130, 246, 0.6)), url('${modernFutureBackground}') center/cover`
                       : 'linear-gradient(135deg, #1e3a8a 0%, #1d4ed8 30%, #2563eb 70%, #3b82f6 100%)'
                   }}>
                
                {/* Feature Roads/Paths System - Modern Age üçün kavisli xətlər */}
                <svg 
                  className="absolute inset-0 w-full h-full pointer-events-none z-5" 
                  viewBox="0 0 100 100" 
                  preserveAspectRatio="none"
                  style={{ 
                    width: '100%', 
                    height: '100%',
                    left: 0,
                    top: 0
                  }}
                >
                  {/* Sequential Connecting Roads - Modern Age kartları arası bağlantılar */}
                  {section.features.map((feature, index) => {
                    if (index === 0) return null;
                    
                    const prevFeature = section.features[index - 1];
                    const isPrevUnlocked = getXpRewardForFeature(prevFeature.id) !== null;
                    
                    // Kartların mərkəz koordinatları
                    const x1 = prevFeature.position.x;
                    const y1 = prevFeature.position.y;
                    const x2 = feature.position.x;
                    const y2 = feature.position.y;
                    
                    const dx = x2 - x1;
                    const dy = y2 - y1;
                    const distance = Math.sqrt(dx * dx + dy * dy);
                    
                    // Kavisli xət üçün kontrol nöqtələri
                    const midX = (x1 + x2) / 2;
                    const midY = (y1 + y2) / 2;
                    
                    // Kavis gücü və yönü
                    const angle = Math.atan2(dy, dx);
                    const perpAngle = angle + Math.PI / 2;
                    const curveStrength = distance * 0.3;
                    
                    // Alternativ kavis yönləri (daha dramatik)
                    const curveDirection = index % 2 === 0 ? 1 : -1;
                    const controlX = midX + Math.cos(perpAngle) * curveStrength * curveDirection;
                    const controlY = midY + Math.sin(perpAngle) * curveStrength * curveDirection;
                    
                    // Modern Çağ üçün EU Blue tema xətt rəngi
                    const strokeColor = isPrevUnlocked ? "#FFFFFF" : "#3B82F6"; // Ağ və ya blue-500
                    
                    return (
                      <g key={`modern-curved-path-${feature.id}`}>
                        <path
                          d={`M ${x1} ${y1} Q ${controlX} ${controlY} ${x2} ${y2}`}
                          stroke={strokeColor}
                          strokeWidth="6"
                          fill="none"
                          className="transition-all duration-1000 ease-in-out"
                          opacity="0.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          vectorEffect="non-scaling-stroke"
                        />
                      </g>
                    );
                  })}
                </svg>

                {/* Texture Pattern overlay - Modern industrial pattern - GİZLİ */}
                {false && <div 
                  className="absolute inset-0 w-full h-full pointer-events-none z-10"
                  style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.05'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
                    backgroundSize: '60px 60px'
                  }}
                />}

                {/* Feature Cards - Antik Roma formatında dizayn */}
                {section.features.map((feature, featureIndex) => {
                  // SAFETY CHECK: Position undefined olduğu halda default position ver
                  if (!feature.position || typeof feature.position.x === 'undefined' || typeof feature.position.y === 'undefined') {
                    console.warn(`⚠️ Feature ${feature.id} has missing position data - skipping render`);
                    return null;
                  }
                  
                  const IconComponent = feature.icon;
                  const isUnlocked = getXpRewardForFeature(feature.id) !== null;
                  
                  // Modern Çağ Sequential Unlock System - FEATURE_ORDER ilə uyğun
                  const modernFeaturesInOrder = [
                    'industrial_revolution', 'steam_engine', 'railways', 'cotton_gin', 'factory_system', // Modern - 1
                    'enlightenment', 'french_revolution', 'napoleon_era', 'american_independence', 'scientific_revolution', // Modern - 2  
                    'electricity', 'telegraph', 'photography', 'medical_advances', 'urbanization', // Modern - 3
                    'world_war_one', 'automobile', 'aviation', 'mass_media', 'womens_rights', // Modern - 4 (FEATURE_ORDER ilə uyğun)
                    'world_war_two', 'nuclear_age', 'united_nations', 'decolonization', 'space_race' // Modern - 5
                  ];
                  
                  const currentFeatureIndex = modernFeaturesInOrder.indexOf(feature.id);
                  
                  // Hazırda neçə Modern Çağ kartı açılıb?
                  const unlockedModernCount = modernFeaturesInOrder.filter(id => getXpRewardForFeature(id) !== null).length;
                  
                  // Bu kart açılma sırası gəlməli olan kartdır?
                  const isNextUnlockable = !isUnlocked && currentFeatureIndex === unlockedModernCount;
                  
                  return (
                    <div
                      key={feature.id}
                      onClick={() => {
                        console.log(`🏭 MODERN KART: ${feature.name} kartına basıldı`);
                        console.log(`🔍 DEBUG: feature=${feature.id}, currentFeatureIndex=${currentFeatureIndex}, unlockedModernCount=${unlockedModernCount}, isUnlocked=${isUnlocked}, isNextUnlockable=${isNextUnlockable}`);
                        if (feature.id === 'world_war_one') {
                          console.log(`🎯 WORLD_WAR_ONE DEBUG:`, {
                            featureId: feature.id,
                            currentFeatureIndex,
                            unlockedModernCount,
                            isUnlocked,
                            isNextUnlockable,
                            modernFeaturesOrder: modernFeaturesInOrder
                          });
                        }
                        // Yalnız açılmış və ya açılma sırası gəlmiş kartların modalı açılsın  
                        if (isUnlocked || isNextUnlockable) {
                          setSelectedFeature(feature);
                          setSelectedSection(section.id); 
                          setShowModernModal(true);
                        } else {
                          console.log(`🚫 Modern kart açılmamış və sırası gəlməmişdir: ${feature.name}`);
                        }
                      }}
                      className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-all duration-500"
                      style={{ 
                        left: `${feature.position.x}%`, 
                        top: `${feature.position.y}%`,
                        zIndex: isNextUnlockable ? 20 : 10
                      }}
                    >
                      <div
                        className={`
                          relative rounded-lg border-2 transition-all duration-500
                          ${isNextUnlockable 
                            ? 'w-24 h-16 bg-gradient-to-br from-blue-600 via-blue-500 to-blue-700 border-blue-300 shadow-lg shadow-blue-400/50 transform scale-[1.35]'
                            : isUnlocked
                            ? 'w-20 h-14 bg-gradient-to-br from-blue-700 to-blue-800 border-blue-500 shadow-lg shadow-blue-500/50'
                            : 'w-20 h-14 bg-gradient-to-br from-blue-500 via-blue-600 to-blue-700 border-blue-500 hover:border-blue-400'
                          }
                          shadow-inner
                        `}
                      >
                        {/* EU Blue Texture Overlay */}
                        <div className="absolute inset-0 rounded-lg opacity-30 bg-gradient-to-br from-transparent via-blue-400/20 to-blue-800/40"></div>
                        
                        {/* Lock Overlay for Locked Cards - Antik Roma sistemi */}
                        {!isUnlocked && !isNextUnlockable && (
                          <div className="absolute inset-0 rounded-lg flex items-center justify-center">
                            <div className="relative">
                              {/* Zincir Tasarımı - Çarpı Şekli */}
                              <div className="absolute inset-0 w-16 h-16 flex items-center justify-center">
                                {/* Dikey Zincir */}
                                <div className="absolute w-1 h-12 bg-gradient-to-b from-gray-400 to-gray-600 rounded-full shadow-sm"></div>
                                {/* Yatay Zincir */}
                                <div className="absolute h-1 w-12 bg-gradient-to-r from-gray-400 to-gray-600 rounded-full shadow-sm"></div>
                                {/* Zincir Halkaları */}
                                <div className="absolute -top-2 w-3 h-3 border-2 border-gray-500 rounded-full bg-gray-600"></div>
                                <div className="absolute -bottom-2 w-3 h-3 border-2 border-gray-500 rounded-full bg-gray-600"></div>
                                <div className="absolute -left-2 w-3 h-3 border-2 border-gray-500 rounded-full bg-gray-600"></div>
                                <div className="absolute -right-2 w-3 h-3 border-2 border-gray-500 rounded-full bg-gray-600"></div>
                              </div>
                              
                              {/* Ortada Ana Kilit */}
                              <div className="relative z-10 bg-gray-700 p-1 rounded-lg shadow-2xl">
                                {/* Kilit Gövdesi */}
                                <div className="w-8 h-6 bg-gradient-to-b from-gray-500 to-gray-700 rounded-sm border-2 border-gray-400 shadow-lg">
                                  <div className="w-full h-full bg-gradient-to-b from-gray-600 to-gray-800 rounded-sm"></div>
                                </div>
                                {/* Kilit Halka */}
                                <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 w-4 h-4 border-2 border-gray-400 rounded-full bg-transparent shadow-md"></div>
                                {/* Kilit Deliği */}
                                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-1 h-3 bg-gray-900 rounded-full"></div>
                                {/* Kilit Parlaklığı */}
                                <div className="absolute top-0 left-0 w-2 h-2 bg-gray-300 rounded-full opacity-60"></div>
                              </div>
                            </div>
                          </div>
                        )}
                        
                        {/* Next Unlockable Card Lock System - Modern Çağ gümüş tema */}
                        {!isUnlocked && isNextUnlockable && (
                          <div className="absolute inset-0 rounded-lg flex items-center justify-center">
                            <div className="relative">
                              {/* Zincir Tasarımı - Çarpı Şekli - Gümüş tonlar */}
                              <div className="absolute inset-0 w-16 h-16 flex items-center justify-center">
                                {/* Dikey Zincir - EU Blue tonlar */}
                                <div className="absolute w-1 h-12 bg-gradient-to-b from-blue-400 to-blue-600 rounded-full shadow-sm"></div>
                                {/* Yatay Zincir - EU Blue tonlar */}
                                <div className="absolute h-1 w-12 bg-gradient-to-r from-blue-400 to-blue-600 rounded-full shadow-sm"></div>
                                {/* Zincir Halkaları - EU Blue tonlar */}
                                <div className="absolute -top-2 w-3 h-3 border-2 border-blue-500 rounded-full bg-blue-600"></div>
                                <div className="absolute -bottom-2 w-3 h-3 border-2 border-blue-500 rounded-full bg-blue-600"></div>
                                <div className="absolute -left-2 w-3 h-3 border-2 border-blue-500 rounded-full bg-blue-600"></div>
                                <div className="absolute -right-2 w-3 h-3 border-2 border-blue-500 rounded-full bg-blue-600"></div>
                              </div>
                              
                              {/* Ortada Ana Kilit - EU Blue tema */}
                              <div className="relative z-10 bg-blue-700 p-1 rounded-lg shadow-2xl">
                                {/* Kilit Gövdesi */}
                                <div className="w-8 h-6 bg-gradient-to-b from-blue-500 to-blue-700 rounded-sm border-2 border-blue-400 shadow-lg">
                                  <div className="w-full h-full bg-gradient-to-b from-blue-600 to-blue-800 rounded-sm"></div>
                                </div>
                                {/* Kilit Halka */}
                                <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 w-4 h-4 border-2 border-blue-400 rounded-full bg-transparent shadow-md"></div>
                                {/* Kilit Deliği */}
                                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-1 h-3 bg-blue-900 rounded-full"></div>
                                {/* Kilit Parlaklığı */}
                                <div className="absolute top-0 left-0 w-2 h-2 bg-blue-300 rounded-full opacity-80"></div>
                              </div>
                            </div>
                          </div>
                        )}
                        
                        <div className="relative flex flex-col items-center justify-center h-full p-2 text-center">
                          <IconComponent className={`w-5 h-5 ${isUnlocked || isNextUnlockable ? 'text-blue-100 drop-shadow-lg' : 'text-blue-400'}`} />
                        </div>

                        {/* Modern Card Glow Effect for Unlocked/Unlockable - EU Blue theme */}
                        {(isUnlocked || isNextUnlockable) && (
                          <>
                            <div className="absolute inset-0 rounded-lg bg-gradient-to-r from-blue-500/20 via-blue-600/20 to-blue-700/20 animate-pulse"></div>
                            {isUnlocked && (
                              <div className="absolute -top-1 -right-1 w-5 h-5 bg-green-500 rounded-full flex items-center justify-center border-2 border-blue-200 shadow-lg">
                                <span className="text-white text-xs font-bold">✓</span>
                              </div>
                            )}
                          </>
                        )}
                        
                        {/* XP Badge for Modern Unlocked Features - Sol üst köşə (Roma kimi dəqiq) */}
                        {(() => {
                          const userFeature = userUnlockedFeatures?.find(uf => uf.featureId === feature.id);
                          return userFeature && userFeature.xpReward ? (
                            <div className="absolute -top-1 -left-1 z-30">
                              <div className="bg-purple-600 text-white px-1.5 py-0.5 rounded-md text-xs font-bold shadow-lg border border-purple-400">
                                +{userFeature.xpReward}
                              </div>
                            </div>
                          ) : null;
                        })()}
                      </div>
                      
                      {/* Feature Name Tooltip - Roma kimi dəqiq format */}
                      <div className={`
                        absolute top-full mt-2 left-1/2 transform -translate-x-1/2 px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-all duration-500
                        ${isUnlocked || isNextUnlockable ? 'bg-blue-600 text-white' : 'bg-blue-700 text-blue-300'}
                      `}>
                        {feature.name}
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>

        {/* Modal Component - Modern Age Modal - Antik Roma tam formatında */}
        {showModernModal && selectedFeature && (
          <Dialog open={showModernModal} onOpenChange={setShowModernModal}>
            <DialogContent className="max-w-2xl w-full h-auto p-0 bg-gradient-to-br from-blue-900 to-blue-800 border-blue-600 shadow-2xl">
              <div className="flex h-auto">
                {/* Sol Kısım - Modern Card Visual */}
                <div className="w-1/2 bg-gradient-to-br from-blue-800 to-blue-700 flex items-center justify-center relative border-r border-blue-600">
                  <div className="relative w-32 h-24">
                    {/* Card Background - Modern teması - EU Blue theme */}
                    <div className="absolute inset-0 rounded-lg border-2 border-blue-500 shadow-2xl"
                         style={{
                           background: 'linear-gradient(135deg, #1e3a8a 0%, #1d4ed8 30%, #2563eb 70%, #3b82f6 100%)'
                         }}>
                      {/* Center Icon */}
                      <div className="absolute inset-0 flex items-center justify-center">
                        <selectedFeature.icon className="w-14 h-14 drop-shadow-2xl filter brightness-110 text-blue-100 opacity-100" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Sağ Kısım - Modern Information */}
                <div className="w-1/2 p-6 space-y-4 flex flex-col justify-center bg-blue-900">
                  {/* Card Name */}
                  <h3 className="text-2xl font-bold text-center font-serif text-blue-200">
                    {selectedFeature.name}
                  </h3>
                  
                  {/* Description */}
                  <p className="text-center leading-tight px-3 py-1 text-blue-100" style={{ fontSize: '11px', lineHeight: '1.3' }}>
                    {selectedFeature.description}
                  </p>

                  {/* Cost and XP Reward */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-center space-x-2 text-lg font-bold rounded-lg p-3 bg-blue-800">
                      <Coins className="w-5 h-5 text-yellow-400" />
                      <span className="text-blue-300">{selectedFeature.cost}</span>
                      <span className="text-sm text-blue-400">coin</span>
                    </div>

                    <div className="flex items-center justify-center space-x-2 text-lg font-bold rounded-lg p-3" style={{ backgroundColor: '#8B5CF6' }}>
                      <Star className="w-5 h-5 text-white" />
                      <span className="text-white">
                        +{selectedFeature.cost}
                      </span>
                      <span className="text-sm text-purple-100">XP</span>
                    </div>
                  </div>

                  {/* Action Button - Modern Çağ Roma kimi dəqiq dizayn */}
                  {(() => {
                    const userFeature = userUnlockedFeatures?.find(uf => uf.featureId === selectedFeature.id);
                    const isAlreadyUnlocked = userFeature && userFeature.xpReward;
                    
                    if (isAlreadyUnlocked) {
                      return (
                        <div className="text-center space-y-2">
                          <div className="flex items-center justify-center space-x-2 text-green-400">
                            <Star className="w-5 h-5" />
                            <span className="font-bold">Kart Açıldı!</span>
                          </div>
                          <p className="text-blue-400 text-sm">
                            Bu kartın faydalarından artıq yararlanırsınız
                          </p>
                        </div>
                      );
                    }
                    
                    return (
                      <>
                        <Button 
                          onClick={handleUnlockFeature}
                          disabled={isUnlocking || !user || (selectedFeature.cost > 0 && user.coins < selectedFeature.cost)}
                          className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-bold py-3 rounded-lg shadow-lg transform transition hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {isUnlocking ? (
                            <>
                              <div className="w-4 h-4 mr-2 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                              Açılıyor...
                            </>
                          ) : (
                            <>
                              <Star className="w-4 h-4 mr-2" />
                              Kartı Aç
                            </>
                          )}
                        </Button>
                        
                        <div className="text-center text-xs text-blue-400">
                          Mevcut bakiye: <span className="text-yellow-400 font-bold">{user?.coins || 0}</span> coin
                        </div>
                      </>
                    );
                  })()}
                </div>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>
    );
  }

  // Galaktik Çağ seçildiyi zaman - Roma strukturunu TAM taklit edən gri tema 
  if (selectedAge === 'galactic' && !showGameMenu) {
    return (
      <div className="h-screen relative overflow-hidden w-full max-w-full mobile-no-horizontal-scroll">
        {/* Fixed Header with Progress - Galaktik Çağ Gri Teması */}
        <div className="absolute top-0 left-0 right-0 z-30 h-16">
          <div className="flex items-center justify-between px-2 py-2 h-full">
            {/* Back Button - Ana menyuya dön */}
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => {
                console.log('🚀 GALACTIC ÇAĞ-DAN MENYUYA DÖNÜŞ - Oyun menyusuna dönülür');
                setSelectedAge(null);
                setShowAncientCivilizations(false);
                setShowGameMenu(true);
              }}
              className="bg-gray-800/80 text-gray-100 border-gray-600 hover:bg-gray-700/80 p-2"
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>

            {/* XP and Coins Display - İkili XP Sistemi */}
            <div className="flex items-center space-x-2">
              {/* Ümumi XP (Heç vaxt sıfırlanmır) */}
              <div className="flex items-center space-x-1">
                <span className="text-purple-400 text-base">⭐</span>
                <span className="text-gray-100 font-bold text-xs">
                  {isRefreshing ? '...' : getTotalUserXp()}
                </span>
              </div>
              {/* Coins */}
              <div className="flex items-center space-x-1 mr-4">
                <Coins className={`w-3 h-3 text-yellow-400 ${isRefreshing ? 'animate-spin' : ''}`} />
                <span className="text-gray-100 font-bold text-xs">
                  {isRefreshing ? '...' : (user?.coins || 0)}
                </span>
              </div>
            </div>

            {/* Current Age Title and Progress - Galaktik Çağ progress dinamik */}
            <div className="flex items-center space-x-2">
              <h1 className="text-gray-100 font-bold text-xs whitespace-nowrap">
                Galaktik Çağ
              </h1>
              <div className="flex items-center space-x-1">
                <span className="text-gray-100 font-bold text-xs">
                  {(() => {
                    // Galaktik Çağ kartlarının XP-sini hesabla
                    const galacticFeatures = GALACTIC_AGE_SECTIONS.flatMap(section => section.features.map(f => f.id));
                    const galacticUnlockedFeatures = userUnlockedFeatures.filter(uf => galacticFeatures.includes(uf.featureId));
                    const currentGalacticXp = galacticUnlockedFeatures.reduce((sum, uf) => sum + (uf.xpReward || 0), 0);
                    const targetXp = 4800; // Galaktik hedef XP (920+940+960+980+1000 = 4800)
                    return `${currentGalacticXp}/${targetXp}`;
                  })()}
                </span>
                <div className="w-12 bg-stone-700/60 rounded-full h-1.5">
                  <div 
                    className="bg-gradient-to-r from-gray-700 to-gray-600 h-1.5 rounded-full transition-all duration-700"
                    style={{ 
                      width: `${(() => {
                        const galacticFeatures = GALACTIC_AGE_SECTIONS.flatMap(section => section.features.map(f => f.id));
                        const galacticUnlockedFeatures = userUnlockedFeatures.filter(uf => galacticFeatures.includes(uf.featureId));
                        const currentGalacticXp = galacticUnlockedFeatures.reduce((sum, uf) => sum + (uf.xpReward || 0), 0);
                        const targetXp = 4800;
                        return Math.min(100, (currentGalacticXp / targetXp) * 100);
                      })()}%` 
                    }}
                  ></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Scrollable Map Container - Roma strukturunun tam kopyası */}
        <div 
          className="h-full overflow-y-auto overflow-x-hidden w-full mobile-no-horizontal-scroll city-page-container"
          style={{ 
            scrollbarWidth: 'none',
            msOverflowStyle: 'none',
            touchAction: 'pan-y',
            overscrollBehavior: 'contain'
          }}
        >
          {GALACTIC_AGE_SECTIONS.map((section, sectionIndex) => {
            // Gri tonlar - Galaktik tema
            const sectionStyle = {
              bgColor: 'from-gray-600 via-slate-500 to-gray-600',
              textColor: 'text-gray-100'
            };
            
            return (
            <div
              key={section.id}
              className={`relative h-screen w-full max-w-full bg-gradient-to-b ${sectionStyle.bgColor} ${sectionStyle.textColor}`}
              style={{
                backgroundImage: `url(${galacticBackground})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                backgroundRepeat: 'no-repeat'
              }}
            >
              {/* Section Title - Hidden for cleaner look */}
              <div className="absolute top-8 left-1/2 transform -translate-x-1/2 text-center z-20 opacity-0">
                <h2 className="text-4xl font-bold font-serif mb-2">{section.title}</h2>
                <div className="w-32 h-1 bg-current opacity-50 mx-auto"></div>
              </div>

              {/* Feature Map Area */}
              <div className="relative w-full max-w-full h-full min-h-screen p-8 pt-24 overflow-hidden">
                
                {/* Feature Roads/Paths System - Roma kimi kavisli xətlər */}
                <svg 
                  className="absolute inset-0 w-full h-full pointer-events-none z-5" 
                  viewBox="0 0 100 100" 
                  preserveAspectRatio="none"
                  style={{ 
                    width: '100%', 
                    height: '100%',
                    left: 0,
                    top: 0
                  }}
                >
                  {/* Sequential Connecting Roads - Galaktik kartları arası bağlantılar */}
                  {section.features.map((feature, index) => {
                    if (index === 0) return null;
                    
                    const prevFeature = section.features[index - 1];
                    const isUnlocked = userUnlockedFeatures.some(uf => uf.featureId === feature.id);
                    const isPrevUnlocked = userUnlockedFeatures.some(uf => uf.featureId === prevFeature.id);
                    
                    // Kartların mərkəz koordinatları
                    const x1 = prevFeature.position.x;
                    const y1 = prevFeature.position.y;
                    const x2 = feature.position.x;
                    const y2 = feature.position.y;
                    
                    const dx = x2 - x1;
                    const dy = y2 - y1;
                    const distance = Math.sqrt(dx * dx + dy * dy);
                    
                    // Kavisli xət üçün kontrol nöqtələri
                    const midX = (x1 + x2) / 2;
                    const midY = (y1 + y2) / 2;
                    
                    // Kavis gücü və yönü
                    const angle = Math.atan2(dy, dx);
                    const perpAngle = angle + Math.PI / 2;
                    const curveStrength = distance * 0.3;
                    
                    // Alternativ kavis yönləri
                    const curveDirection = index % 2 === 0 ? 1 : -1;
                    const controlX = midX + Math.cos(perpAngle) * curveStrength * curveDirection;
                    const controlY = midY + Math.sin(perpAngle) * curveStrength * curveDirection;
                    
                    // Xət rəngi - əvvəlki kart açıbsa ağ, bağlıysa gri
                    const strokeColor = isPrevUnlocked ? "#FFFFFF" : "#6B7280";
                    
                    return (
                      <g key={`curved-path-${feature.id}`}>
                        <path
                          d={`M ${x1} ${y1} Q ${controlX} ${controlY} ${x2} ${y2}`}
                          stroke={strokeColor}
                          strokeWidth="6"
                          fill="none"
                          className="transition-all duration-1000 ease-in-out"
                          opacity="0.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          vectorEffect="non-scaling-stroke"
                        />
                      </g>
                    );
                  })}
                </svg>
                
                {/* Galactic Features Map - Roma kimi tam struktur */}
                {section.features.map((feature, featureIndex) => {
                  const IconComponent = feature.icon;
                  const isUnlocked = userUnlockedFeatures.some(uf => uf.featureId === feature.id);
                  const hasXpReward = userUnlockedFeatures.find(uf => uf.featureId === feature.id)?.xpReward;
                  const isNextUnlockable = getNextUnlockableFeature() === feature.id;
                  
                  return (
                    <div
                      key={feature.id}
                      className="absolute transition-all duration-500 transform-gpu will-change-transform"
                      style={{
                        left: `${feature.position.x}%`,
                        top: `${feature.position.y}%`,
                        transform: 'translate(-50%, -50%)',
                        zIndex: isUnlocked ? 25 : (isNextUnlockable ? 20 : 15)
                      }}
                    >
                      {/* Feature Card - Roma kilid sistemi ilə */}
                      <div
                        onClick={() => {
                          console.log('🚀 Galaktik kart tıklama:', {
                            featureId: feature.id,
                            sectionId: section.id,
                            isUnlocked,
                            isNextUnlockable,
                            canClick: isUnlocked || isNextUnlockable
                          });
                          
                          if (isUnlocked || isNextUnlockable) {
                            handleFeatureClick(feature, section.id);
                          }
                        }}
                        className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-all duration-500 hover:scale-110"
                        style={{ 
                          left: `${feature.position.x}%`, 
                          top: `${feature.position.y}%`,
                          zIndex: isNextUnlockable ? 20 : 10
                        }}
                      >
                        <div
                          className={`
                            relative rounded-lg border-2 transition-all duration-500 transform
                            ${isNextUnlockable 
                              ? 'w-24 h-16 bg-gradient-to-br from-gray-600 via-gray-500 to-gray-700 border-gray-300 shadow-lg shadow-gray-400/50 scale-[1.35]'
                              : isUnlocked
                              ? 'w-20 h-14 bg-gradient-to-br from-gray-700 to-gray-800 border-gray-500 shadow-lg shadow-gray-500/50'
                              : 'w-20 h-14 bg-gradient-to-br from-gray-500 via-gray-600 to-gray-700 border-gray-500 hover:border-gray-400'
                            }
                            shadow-inner
                          `}
                        >
                          {/* Galactic Stone Texture Overlay */}
                          <div className="absolute inset-0 rounded-lg opacity-30 bg-gradient-to-br from-transparent via-gray-400/20 to-gray-800/40"></div>
                          
                          {/* Lock Overlay for Locked Cards - Roma sistemi */}
                          {!isUnlocked && !isNextUnlockable && (
                            <div className="absolute inset-0 rounded-lg flex items-center justify-center">
                              <div className="relative">
                                {/* Zincir Tasarımı - Çarpı Şekli */}
                                <div className="absolute inset-0 w-16 h-16 flex items-center justify-center">
                                  {/* Dikey Zincir */}
                                  <div className="absolute w-1 h-12 bg-gradient-to-b from-gray-400 to-gray-600 rounded-full shadow-sm"></div>
                                  {/* Yatay Zincir */}
                                  <div className="absolute h-1 w-12 bg-gradient-to-r from-gray-400 to-gray-600 rounded-full shadow-sm"></div>
                                  {/* Zincir Halkaları */}
                                  <div className="absolute -top-2 w-3 h-3 border-2 border-gray-500 rounded-full bg-gray-600"></div>
                                  <div className="absolute -bottom-2 w-3 h-3 border-2 border-gray-500 rounded-full bg-gray-600"></div>
                                  <div className="absolute -left-2 w-3 h-3 border-2 border-gray-500 rounded-full bg-gray-600"></div>
                                  <div className="absolute -right-2 w-3 h-3 border-2 border-gray-500 rounded-full bg-gray-600"></div>
                                </div>
                                
                                {/* Ortada Ana Kilit */}
                                <div className="relative z-10 bg-gray-700 p-1 rounded-lg shadow-2xl">
                                  {/* Kilit Gövdesi */}
                                  <div className="w-8 h-6 bg-gradient-to-b from-gray-500 to-gray-700 rounded-sm border-2 border-gray-400 shadow-lg">
                                    <div className="w-full h-full bg-gradient-to-b from-gray-600 to-gray-800 rounded-sm"></div>
                                  </div>
                                  {/* Kilit Halka */}
                                  <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 w-4 h-4 border-2 border-gray-400 rounded-full bg-transparent shadow-md"></div>
                                  {/* Kilit Deliği */}
                                  <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-1 h-3 bg-gray-900 rounded-full"></div>
                                  {/* Kilit Parlaklığı */}
                                  <div className="absolute top-0 left-0 w-2 h-2 bg-gray-300 rounded-full opacity-60"></div>
                                </div>
                              </div>
                            </div>
                          )}
                          
                          {/* Next Unlockable Card Lock System - Gri tema */}
                          {!isUnlocked && isNextUnlockable && (
                            <div className="absolute inset-0 rounded-lg flex items-center justify-center">
                              <div className="relative">
                                {/* Zincir Tasarımı - Çarpı Şekli - Gri tonlar */}
                                <div className="absolute inset-0 w-16 h-16 flex items-center justify-center">
                                  {/* Dikey Zincir - Gri tonlar */}
                                  <div className="absolute w-1 h-12 bg-gradient-to-b from-gray-400 to-gray-600 rounded-full shadow-sm"></div>
                                  {/* Yatay Zincir - Gri tonlar */}
                                  <div className="absolute h-1 w-12 bg-gradient-to-r from-gray-400 to-gray-600 rounded-full shadow-sm"></div>
                                  {/* Zincir Halkaları - Gri tonlar */}
                                  <div className="absolute -top-2 w-3 h-3 border-2 border-gray-500 rounded-full bg-gray-600"></div>
                                  <div className="absolute -bottom-2 w-3 h-3 border-2 border-gray-500 rounded-full bg-gray-600"></div>
                                  <div className="absolute -left-2 w-3 h-3 border-2 border-gray-500 rounded-full bg-gray-600"></div>
                                  <div className="absolute -right-2 w-3 h-3 border-2 border-gray-500 rounded-full bg-gray-600"></div>
                                </div>
                                
                                {/* Ortada Ana Kilit - Gri tema */}
                                <div className="relative z-10 bg-gray-700 p-1 rounded-lg shadow-2xl">
                                  {/* Kilit Gövdesi */}
                                  <div className="w-8 h-6 bg-gradient-to-b from-gray-500 to-gray-700 rounded-sm border-2 border-gray-400 shadow-lg">
                                    <div className="w-full h-full bg-gradient-to-b from-gray-600 to-gray-800 rounded-sm"></div>
                                  </div>
                                  {/* Kilit Halka */}
                                  <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 w-4 h-4 border-2 border-gray-400 rounded-full bg-transparent shadow-md"></div>
                                  {/* Kilit Deliği */}
                                  <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-1 h-3 bg-gray-900 rounded-full"></div>
                                  {/* Kilit Parlaklığı */}
                                  <div className="absolute top-0 left-0 w-2 h-2 bg-gray-300 rounded-full opacity-80"></div>
                                </div>
                              </div>
                            </div>
                          )}
                          
                          <div className="relative flex flex-col items-center justify-center h-full p-2 text-center">
                            <IconComponent className={`w-5 h-5 ${isUnlocked || isNextUnlockable ? 'text-gray-100 drop-shadow-lg' : 'text-stone-400'}`} />
                          </div>

                          {/* Galactic Card Glow Effect for Unlocked/Unlockable */}
                          {(isUnlocked || isNextUnlockable) && (
                            <>
                              <div className="absolute inset-0 rounded-lg bg-gradient-to-r from-gray-500/20 via-gray-600/20 to-gray-700/20 animate-pulse"></div>
                              {isUnlocked && (
                                <div className="absolute -top-1 -right-1 w-5 h-5 bg-green-500 rounded-full flex items-center justify-center border-2 border-gray-200 shadow-lg">
                                  <span className="text-white text-xs font-bold">✓</span>
                                </div>
                              )}
                            </>
                          )}

                          {/* XP Badge for Galactic Features - Sol üst köşə */}
                          <div className="absolute -top-1 -left-1 z-30">
                            <div className="bg-purple-600 text-white px-1.5 py-0.5 rounded-md text-xs font-bold shadow-lg border border-purple-400">
                              +{feature.cost}
                            </div>
                          </div>
                        </div>

                        {/* Feature Name Tooltip */}
                        <div className={`
                          absolute top-full mt-2 left-1/2 transform -translate-x-1/2 px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-all duration-500
                          ${isUnlocked || isNextUnlockable ? 'bg-gray-600 text-white' : 'bg-stone-700 text-stone-300'}
                        `}>
                          {feature.name}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            );
          })}
        </div>

        {/* Modal - Galaktik Kartları üçün */}
        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogContent className="p-0 max-w-2xl w-full h-[400px] bg-gradient-to-b from-gray-700 to-gray-900 border-gray-600">
            {selectedFeature && (
              <div className="flex h-full">
                {/* Sol Kısım - Visual */}
                <div className="w-1/2 flex items-center justify-center bg-gray-800 relative overflow-hidden">
                  <div className="absolute inset-0 bg-gray-900/20"></div>
                  <div className="relative z-10 text-center">
                    <div className="mb-4">
                      <div className="w-28 h-28 mx-auto bg-gradient-to-br from-gray-600 to-slate-700 rounded-2xl shadow-2xl flex items-center justify-center border-4 border-gray-400">
                        <div className="relative">
                          <selectedFeature.icon className="w-14 h-14 drop-shadow-2xl filter brightness-110 text-gray-100 opacity-100" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Sağ Kısım - Galactic Information */}
                <div className="w-1/2 p-6 space-y-4 flex flex-col justify-center bg-gray-900">
                  {/* Card Name */}
                  <h3 className="text-2xl font-bold text-center font-serif text-gray-200">
                    {selectedFeature.name}
                  </h3>
                  
                  {/* Description */}
                  <p className="text-center leading-tight px-3 py-1 text-gray-100" style={{ fontSize: '9px', lineHeight: '1.2' }}>
                    {selectedFeature.description}
                  </p>

                  {/* Cost and XP Reward */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-center space-x-2 text-lg font-bold rounded-lg p-3 bg-gray-800">
                      <Coins className="w-5 h-5 text-gray-400" />
                      <span className="text-gray-300">{selectedFeature.cost}</span>
                      <span className="text-sm text-gray-400">coin</span>
                    </div>

                    <div className="flex items-center justify-center space-x-2 text-lg font-bold rounded-lg p-3 bg-purple-900">
                      <Star className="w-5 h-5 text-purple-400" />
                      <span className="text-purple-300">
                        +{selectedFeature.cost}
                      </span>
                      <span className="text-sm text-purple-400">XP</span>
                    </div>
                  </div>

                  {/* Action Button - Galactic Roma kimi dəqiq dizayn */}
                  {(() => {
                    const userFeature = userUnlockedFeatures?.find(uf => uf.featureId === selectedFeature.id);
                    const isAlreadyUnlocked = userFeature && userFeature.xpReward;
                    
                    if (isAlreadyUnlocked) {
                      return (
                        <div className="text-center space-y-2">
                          <div className="flex items-center justify-center space-x-2 text-green-400">
                            <Star className="w-5 h-5" />
                            <span className="font-bold">Kart Açıldı!</span>
                          </div>
                          <p className="text-gray-400 text-sm">
                            Bu kartın faydalarından artıq yararlanırsınız
                          </p>
                        </div>
                      );
                    }
                    
                    return (
                      <>
                        <Button 
                          onClick={handleUnlockFeature}
                          disabled={isUnlocking || !user || (selectedFeature.cost > 0 && user.coins < selectedFeature.cost)}
                          className="w-full bg-gradient-to-r from-gray-600 to-slate-600 hover:from-gray-700 hover:to-slate-700 text-white font-bold py-3 rounded-lg shadow-lg transform transition hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {isUnlocking ? (
                            <>
                              <div className="w-4 h-4 mr-2 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                              Açılıyor...
                            </>
                          ) : (
                            <>
                              <Star className="w-4 h-4 mr-2" />
                              Kartı Aç
                            </>
                          )}
                        </Button>
                        
                        <div className="text-center text-xs text-gray-400">
                          Mevcut bakiye: <span className="text-yellow-400 font-bold">{user?.coins || 0}</span> coin
                        </div>
                      </>
                    );
                  })()}
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

      </div>
    );
  }

  // Fallback - state düzgün deyilsə oyun menyusuna yönləndir  
  useEffect(() => {
    // Əgər heç nə seçilməyibsə və menyu da göstərilmirsə
    if (!selectedAge && !showGameMenu && !showAncientCivilizations && !isLoading) {
      console.log('🔄 STATE DÜZƏLTMƏSİ: Oyun menyusuna yönləndiriliyor');
      setShowGameMenu(true);
    }
  }, [selectedAge, showGameMenu, showAncientCivilizations, isLoading]);

  // Bu nöqtəyə gəlməməli - əgər gəlibsə avtomatik menyu göstər
  return (
    <div className="h-screen w-full flex items-center justify-center bg-gradient-to-b from-slate-900 to-slate-700">
      <div className="text-center text-white">
        <h1 className="text-2xl font-bold mb-4">🎮 Oyuna Yönləndirilir...</h1>
        <div className="w-8 h-8 border-4 border-white/30 border-t-white rounded-full animate-spin mx-auto"></div>
      </div>
    </div>
  );
}
