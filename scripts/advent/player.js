(function(global){
'use strict'
const window={}
window.lyrics={"vi":[{"text":"Tiếng chuông","start":0.46,"end":1.296,"_timeUnit":"sec","words":[{"word":"Tiếng","start":0.46,"end":0.878},{"word":"chuông","start":0.878,"end":1.296}]},{"text":"ngân vang,","start":2.03,"end":2.867,"_timeUnit":"sec","words":[{"word":"ngân","start":2.03,"end":2.449},{"word":"vang,","start":2.449,"end":2.867}]},{"text":"gửi lời chúc lành","start":3.55,"end":4.997,"_timeUnit":"sec","words":[{"word":"gửi","start":3.55,"end":3.912},{"word":"lời","start":3.912,"end":4.274},{"word":"chúc","start":4.274,"end":4.635},{"word":"lành","start":4.635,"end":4.997}]},{"text":"cho mọi người.","start":5.75,"end":6.737,"_timeUnit":"sec","words":[{"word":"cho","start":5.75,"end":6.079},{"word":"mọi","start":6.079,"end":6.408},{"word":"người.","start":6.408,"end":6.737}]}],"km":[{"text":"សំឡេងជួង","start":0.46,"end":1.743,"_timeUnit":"sec","words":[{"word":"សំឡេងជួង","start":0.46,"end":1.743}]},{"text":"បន្លឺឡើង","start":2.03,"end":3.092,"_timeUnit":"sec","words":[{"word":"បន្លឺឡើង","start":2.03,"end":3.092}]},{"text":"សូមជូនពរជ័យ","start":3.55,"end":5.379,"_timeUnit":"sec","words":[{"word":"សូមជូនពរជ័យ","start":3.55,"end":5.379}]},{"text":"ដល់អ្នករាល់គ្នា។","start":5.75,"end":7.174,"_timeUnit":"sec","words":[{"word":"ដល់អ្នករាល់គ្នា។","start":5.75,"end":7.174}]}]};window.hits=[[0.2833,-1,2.443,-1],[0.545,1,2.346,-1],[2.2833,-1,2.125,-1],[2.5633,1,2.188,-1]];window.prayers={"vi":[{"text":"Dưới ánh nắng mai,","start":0.6051,"end":2.3337,"_timeUnit":"sec","words":[{"word":"Dưới","start":0.605,"end":1.037},{"word":"ánh","start":1.037,"end":1.469},{"word":"nắng","start":1.469,"end":1.902},{"word":"mai,","start":1.902,"end":2.334}]},{"text":"con đặt xuống","start":2.5325,"end":3.8249,"_timeUnit":"sec","words":[{"word":"con","start":2.533,"end":2.963},{"word":"đặt","start":2.963,"end":3.394},{"word":"xuống","start":3.394,"end":3.825}]},{"text":"mọi gánh nặng","start":4.1992,"end":5.2495,"_timeUnit":"sec","words":[{"word":"mọi","start":4.199,"end":4.549},{"word":"gánh","start":4.549,"end":4.899},{"word":"nặng","start":4.899,"end":5.25}]},{"text":"trong lòng.","start":5.4483,"end":6.3372,"_timeUnit":"sec","words":[{"word":"trong","start":5.448,"end":5.893},{"word":"lòng.","start":5.893,"end":6.337}]}],"km":[{"text":"ក្រោមពន្លឺព្រឹកព្រលឹម","start":0.5889,"end":2.4911,"_timeUnit":"sec","words":[{"word":"ក្រោមពន្លឺព្រឹកព្រលឹម","start":0.589,"end":2.491}]},{"text":"ខ្ញុំដាក់ចុះ","start":2.6823,"end":3.869,"_timeUnit":"sec","words":[{"word":"ខ្ញុំដាក់ចុះ","start":2.682,"end":3.869}]},{"text":"រាល់បន្ទុក","start":4.229,"end":5.3224,"_timeUnit":"sec","words":[{"word":"រាល់បន្ទុក","start":4.229,"end":5.322}]},{"text":"ក្នុងចិត្តខ្ញុំ។","start":5.5136,"end":6.9613,"_timeUnit":"sec","words":[{"word":"ក្នុងចិត្តខ្ញុំ។","start":5.514,"end":6.961}]}]}
const {lyrics,hits,prayers}=window
const tracks=[{"id":1,"lang":"vi","previewSec":6.3,"vi":[{"text":"Đêm nay,","start":0.36,"end":1.095,"_timeUnit":"sec","words":[{"word":"Đêm","start":0.36,"end":0.728},{"word":"nay,","start":0.728,"end":1.095}]},{"text":"ngôi sao nhỏ","start":1.264,"end":2.369,"_timeUnit":"sec","words":[{"word":"ngôi","start":1.264,"end":1.632},{"word":"sao","start":1.632,"end":2.001},{"word":"nhỏ","start":2.001,"end":2.369}]},{"text":"dẫn con về","start":2.689,"end":3.828,"_timeUnit":"sec","words":[{"word":"dẫn","start":2.689,"end":3.069},{"word":"con","start":3.069,"end":3.448},{"word":"về","start":3.448,"end":3.828}]},{"text":"bên Mùa đông ấm.","start":3.998,"end":5.294,"_timeUnit":"sec","words":[{"word":"bên","start":3.998,"end":4.322},{"word":"Mùa","start":4.322,"end":4.646},{"word":"đông","start":4.646,"end":4.97},{"word":"ấm.","start":4.97,"end":5.294}]}],"km":[{"start":0.36,"end":1.095,"text":"យប់នេះ"},{"start":1.264,"end":2.369,"text":"ផ្កាយតូចមួយ"},{"start":2.689,"end":3.828,"text":"នាំខ្ញុំទៅជិត"},{"start":3.998,"end":5.294,"text":"សុភមង្គលយេស៊ូ។"}]},{"id":2,"lang":"km","previewSec":10.4,"km":[{"text":"ឱពន្លឺសន្តិភាព","start":0.36,"end":1.568,"_timeUnit":"sec","words":[{"word":"ឱពន្លឺសន្តិភាព","start":0.36,"end":1.568}]},{"text":"ពេលរាត្រីមកដល់","start":1.878,"end":3.585,"_timeUnit":"sec","words":[{"word":"ពេលរាត្រីមកដល់","start":1.878,"end":3.585}]},{"text":"សូមថែរក្សា","start":4.045,"end":5.539,"_timeUnit":"sec","words":[{"word":"សូមថែរក្សា","start":4.045,"end":5.539}]},{"text":"ក្រុមគ្រួសារខ្ញុំ","start":5.849,"end":7.494,"_timeUnit":"sec","words":[{"word":"ក្រុមគ្រួសារខ្ញុំ","start":5.849,"end":7.494}]},{"text":"ឱ្យបានសុខសាន្ត។","start":7.954,"end":9.426,"_timeUnit":"sec","words":[{"word":"ឱ្យបានសុខសាន្ត។","start":7.954,"end":9.426}]}],"vi":[{"start":0.36,"end":1.568,"text":"Mong sao,"},{"start":1.878,"end":3.585,"text":"khi đêm xuống,"},{"start":4.045,"end":5.539,"text":"xin gìn giữ"},{"start":5.849,"end":7.494,"text":"gia đình con"},{"start":7.954,"end":9.426,"text":"trong bình an."}]},{"id":3,"lang":"vi","previewSec":8,"vi":[{"text":"Mẹ hiền yêu ơi,","start":0.36,"end":1.755,"_timeUnit":"sec","words":[{"word":"Mẹ","start":0.36,"end":0.709},{"word":"hiền","start":0.709,"end":1.058},{"word":"yêu","start":1.058,"end":1.406},{"word":"ơi,","start":1.406,"end":1.755}]},{"text":"xin nắm tay con,","start":2.065,"end":3.434,"_timeUnit":"sec","words":[{"word":"xin","start":2.065,"end":2.407},{"word":"nắm","start":2.407,"end":2.75},{"word":"tay","start":2.75,"end":3.092},{"word":"con,","start":3.092,"end":3.434}]},{"text":"dắt con đi qua","start":3.894,"end":5.237,"_timeUnit":"sec","words":[{"word":"dắt","start":3.894,"end":4.23},{"word":"con","start":4.23,"end":4.566},{"word":"đi","start":4.566,"end":4.901},{"word":"qua","start":4.901,"end":5.237}]},{"text":"những ngày giông bão.","start":5.547,"end":6.932,"_timeUnit":"sec","words":[{"word":"những","start":5.547,"end":5.893},{"word":"ngày","start":5.893,"end":6.24},{"word":"giông","start":6.24,"end":6.586},{"word":"bão.","start":6.586,"end":6.932}]}],"km":[{"start":0.36,"end":1.755,"text":"ឱអ្នកម្តាយដ៏ល្អ"},{"start":2.065,"end":3.434,"text":"សូមកាន់ដៃខ្ញុំ"},{"start":3.894,"end":5.237,"text":"នាំខ្ញុំឆ្លងកាត់"},{"start":5.547,"end":6.932,"text":"ថ្ងៃព្យុះភ្លៀង។"}]},{"id":4,"lang":"km","previewSec":7.9,"km":[{"text":"ក្នុងឆ្នាំថ្មីនេះ","start":0.36,"end":1.988,"_timeUnit":"sec","words":[{"word":"ក្នុងឆ្នាំថ្មីនេះ","start":0.36,"end":1.988}]},{"text":"សូមភាពកក់ក្តៅ","start":2.158,"end":3.326,"_timeUnit":"sec","words":[{"word":"សូមភាពកក់ក្តៅ","start":2.158,"end":3.326}]},{"text":"ប្រទានសេចក្ដីសុខ","start":3.646,"end":5.173,"_timeUnit":"sec","words":[{"word":"ប្រទានសេចក្ដីសុខ","start":3.646,"end":5.173}]},{"text":"ដល់គ្រប់គ្រួសារ។","start":5.343,"end":6.865,"_timeUnit":"sec","words":[{"word":"ដល់គ្រប់គ្រួសារ។","start":5.343,"end":6.865}]}],"vi":[{"start":0.36,"end":1.988,"text":"Trong năm mới này,"},{"start":2.158,"end":3.326,"text":"xin Đời"},{"start":3.646,"end":5.173,"text":"ban bình an"},{"start":5.343,"end":6.865,"text":"cho mọi gia đình."}]},{"id":5,"lang":"vi","previewSec":6.3,"vi":[{"text":"Đừng sợ!","start":0.36,"end":1.175,"_timeUnit":"sec","words":[{"word":"Đừng","start":0.36,"end":0.768},{"word":"sợ!","start":0.768,"end":1.175}]},{"text":"Có Đời ở bên.","start":1.345,"end":2.727,"_timeUnit":"sec","words":[{"word":"Có","start":1.345,"end":1.691},{"word":"Đời","start":1.691,"end":2.036},{"word":"ở","start":2.036,"end":2.382},{"word":"bên.","start":2.382,"end":2.727}]},{"text":"Con không bao giờ","start":3.047,"end":4.366,"_timeUnit":"sec","words":[{"word":"Con","start":3.047,"end":3.377},{"word":"không","start":3.377,"end":3.707},{"word":"bao","start":3.707,"end":4.036},{"word":"giờ","start":4.036,"end":4.366}]},{"text":"một mình.","start":4.536,"end":5.279,"_timeUnit":"sec","words":[{"word":"một","start":4.536,"end":4.908},{"word":"mình.","start":4.908,"end":5.279}]}],"km":[{"start":0.36,"end":1.175,"text":"កុំភ័យខ្លាច!"},{"start":1.345,"end":2.727,"text":"ភាពកក់ក្តៅនៅជិតអ្នក។"},{"start":3.047,"end":4.366,"text":"អ្នកមិនដែលនៅ"},{"start":4.536,"end":5.279,"text":"ម្នាក់ឯងទេ។"}]},{"id":6,"lang":"km","previewSec":9.7,"km":[{"text":"រីករាយបុណ្យណូអែល!","start":0.36,"end":2.03,"_timeUnit":"sec","words":[{"word":"រីករាយបុណ្យណូអែល!","start":0.36,"end":2.03}]},{"text":"ពន្លឺព្រឹកព្រលឹម","start":2.2,"end":3.296,"_timeUnit":"sec","words":[{"word":"ពន្លឺព្រឹកព្រលឹម","start":2.2,"end":3.296}]},{"text":"បានប្រសូតហើយ។","start":3.616,"end":5.117,"_timeUnit":"sec","words":[{"word":"បានប្រសូតហើយ។","start":3.616,"end":5.117}]},{"text":"សូមឱ្យមានសន្តិភាព","start":5.287,"end":6.986,"_timeUnit":"sec","words":[{"word":"សូមឱ្យមានសន្តិភាព","start":5.287,"end":6.986}]},{"text":"នៅលើផែនដី។","start":7.306,"end":8.679,"_timeUnit":"sec","words":[{"word":"នៅលើផែនដី។","start":7.306,"end":8.679}]}],"vi":[{"start":0.36,"end":2.03,"text":"Mừng Giáng Sinh!"},{"start":2.2,"end":3.296,"text":"Ánh nắng sớm"},{"start":3.616,"end":5.117,"text":"đã giáng sinh."},{"start":5.287,"end":6.986,"text":"Bình an"},{"start":7.306,"end":8.679,"text":"dưới thế."}]},{"id":7,"lang":"vi","previewSec":7.1,"vi":[{"text":"Năm mới đến rồi!","start":0.36,"end":1.632,"_timeUnit":"sec","words":[{"word":"Năm","start":0.36,"end":0.678},{"word":"mới","start":0.678,"end":0.996},{"word":"đến","start":0.996,"end":1.314},{"word":"rồi!","start":1.314,"end":1.632}]},{"text":"Con xin gửi lại","start":1.802,"end":3.037,"_timeUnit":"sec","words":[{"word":"Con","start":1.802,"end":2.111},{"word":"xin","start":2.111,"end":2.42},{"word":"gửi","start":2.42,"end":2.728},{"word":"lại","start":2.728,"end":3.037}]},{"text":"những lo âu cũ","start":3.357,"end":4.699,"_timeUnit":"sec","words":[{"word":"những","start":3.357,"end":3.693},{"word":"lo","start":3.693,"end":4.028},{"word":"âu","start":4.028,"end":4.364},{"word":"cũ","start":4.364,"end":4.699}]},{"text":"trong bình yên.","start":4.869,"end":6.067,"_timeUnit":"sec","words":[{"word":"trong","start":4.869,"end":5.268},{"word":"bình","start":5.268,"end":5.668},{"word":"yên.","start":5.668,"end":6.067}]}],"km":[{"start":0.36,"end":1.632,"text":"ឆ្នាំថ្មីមកដល់ហើយ!"},{"start":1.802,"end":3.037,"text":"ខ្ញុំសូមផ្ញើ"},{"start":3.357,"end":4.699,"text":"ទុក្ខកង្វល់ចាស់ៗ"},{"start":4.869,"end":6.067,"text":"ក្នុងពន្លឺហស្តភាពកក់ក្តៅ។"}]},{"id":8,"lang":"km","previewSec":11,"km":[{"text":"ឱអ្នកម្តាយដ៏ល្អ","start":0.36,"end":1.976,"_timeUnit":"sec","words":[{"word":"ឱអ្នកម្តាយដ៏ល្អ","start":0.36,"end":1.976}]},{"text":"សូមអធិស្ឋាន","start":2.286,"end":3.784,"_timeUnit":"sec","words":[{"word":"សូមអធិស្ឋាន","start":2.286,"end":3.784}]},{"text":"ឱ្យយើងខ្ញុំ","start":4.244,"end":5.431,"_timeUnit":"sec","words":[{"word":"ឱ្យយើងខ្ញុំ","start":4.244,"end":5.431}]},{"text":"នៅថ្ងៃនេះ","start":5.741,"end":6.817,"_timeUnit":"sec","words":[{"word":"នៅថ្ងៃនេះ","start":5.741,"end":6.817}]},{"text":"និងជារៀងរហូត។","start":7.277,"end":8.777,"_timeUnit":"sec","words":[{"word":"និងជារៀងរហូត។","start":7.277,"end":8.777}]},{"text":"សុខសាន្ត។","start":9.087,"end":9.943,"_timeUnit":"sec","words":[{"word":"សុខសាន្ត។","start":9.087,"end":9.943}]}],"vi":[{"start":0.36,"end":1.976,"text":"Lạy Mẹ hiền yêu,"},{"start":2.286,"end":3.784,"text":"xin ước mong"},{"start":4.244,"end":5.431,"text":"cho chúng con"},{"start":5.741,"end":6.817,"text":"hôm nay"},{"start":7.277,"end":8.777,"text":"và mãi mãi."},{"start":9.087,"end":9.943,"text":"Bình an."}]},{"id":9,"lang":"vi","previewSec":7.1,"vi":[{"text":"Chuông ngân vang,","start":0.36,"end":1.429,"_timeUnit":"sec","words":[{"word":"Chuông","start":0.36,"end":0.716},{"word":"ngân","start":0.716,"end":1.073},{"word":"vang,","start":1.073,"end":1.429}]},{"text":"mừng mùa lễ hội!","start":1.599,"end":3.069,"_timeUnit":"sec","words":[{"word":"mừng","start":1.599,"end":1.967},{"word":"mùa","start":1.967,"end":2.334},{"word":"lễ","start":2.334,"end":2.702},{"word":"hội!","start":2.702,"end":3.069}]},{"text":"Bình an dưới thế","start":3.389,"end":4.719,"_timeUnit":"sec","words":[{"word":"Bình","start":3.389,"end":3.722},{"word":"an","start":3.722,"end":4.054},{"word":"dưới","start":4.054,"end":4.387},{"word":"thế","start":4.387,"end":4.719}]},{"text":"cho người thiện tâm.","start":4.889,"end":6.118,"_timeUnit":"sec","words":[{"word":"cho","start":4.889,"end":5.196},{"word":"người","start":5.196,"end":5.504},{"word":"thiện","start":5.504,"end":5.811},{"word":"tâm.","start":5.811,"end":6.118}]}],"km":[{"start":0.36,"end":1.429,"text":"កណ្តឹងបន្លឺឡើង"},{"start":1.599,"end":3.069,"text":"អបអរពន្លឺព្រឹកព្រលឹមប្រសូត!"},{"start":3.389,"end":4.719,"text":"សន្តិភាពលើផែនដី"},{"start":4.889,"end":6.118,"text":"ដល់មនុស្សមានចិត្តល្អ។"}]},{"id":10,"lang":"km","previewSec":8.6,"km":[{"text":"រាល់ព្រឹក","start":0.36,"end":1.092,"_timeUnit":"sec","words":[{"word":"រាល់ព្រឹក","start":0.36,"end":1.092}]},{"text":"ពេលបើកភ្នែក","start":1.262,"end":2.377,"_timeUnit":"sec","words":[{"word":"ពេលបើកភ្នែក","start":1.262,"end":2.377}]},{"text":"ខ្ញុំសូមអរពន្លឺគុណ","start":2.697,"end":4.66,"_timeUnit":"sec","words":[{"word":"ខ្ញុំសូមអរពន្លឺគុណ","start":2.697,"end":4.66}]},{"text":"ភាពកក់ក្តៅ","start":4.83,"end":5.571,"_timeUnit":"sec","words":[{"word":"ភាពកក់ក្តៅ","start":4.83,"end":5.571}]},{"text":"សម្រាប់ជីវិតថ្មី។","start":5.891,"end":7.594,"_timeUnit":"sec","words":[{"word":"សម្រាប់ជីវិតថ្មី។","start":5.891,"end":7.594}]}],"vi":[{"start":0.36,"end":1.092,"text":"Mỗi sớm mai,"},{"start":1.262,"end":2.377,"text":"khi mở mắt,"},{"start":2.697,"end":4.66,"text":"con xin cảm tạ"},{"start":4.83,"end":5.571,"text":"Đời"},{"start":5.891,"end":7.594,"text":"vì sự sống mới."}]}]
let currentFont,currentAdj={},custom,language,host=global.adventHost,base='/advent/'
const create=host?host.create:(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h})
const image=host?host.image:async file=>{let im=new Image();im.src=base+file;await im.decode();return im}
const fontName=lang=>lang==='km'?'Battambang-Bold':'BeVietnamPro-Bold'
const VN_FONTS={"Alfa Slab One":"fonts/AlfaSlabOne-Regular.ttf","Allura":"fonts/Allura-Regular.ttf","Anton":"fonts/Anton-Regular.ttf","Archivo":"fonts/Archivo-VariableFont-wght-Regular.ttf","Arimo":"fonts/Arimo-Bold.ttf","Asap Condensed":"fonts/AsapCondensed-Bold.ttf","Bad Script":"fonts/BadScript-Regular.ttf","Baloo 2":"fonts/Baloo2-VariableFont_wght.ttf","Barlow Condensed":"fonts/BarlowCondensed-Bold.ttf","Be Vietnam Pro":"fonts/BeVietnamPro-Bold.ttf","Bricolage Grotesque":"fonts/BricolageGrotesque-VariableFont_opsz,wdth,wght.ttf","Calistoga":"fonts/Calistoga-Regular.ttf","Carattere":"fonts/Carattere-Regular.ttf","Cormorant Garamond":"fonts/CormorantGaramond-VariableFont-wght-Regular.ttf","Dancing Script":"fonts/DancingScript-VariableFont_wght.ttf","Fira Sans":"fonts/FiraSans-Bold.ttf","Fjalla One":"fonts/FjallaOne-Regular.ttf","Francois One":"fonts/FrancoisOne-Regular.ttf","Fredoka":"fonts/Fredoka-Bold.ttf","Gelasio":"fonts/Gelasio-VariableFont_wght.ttf","Great Vibes":"fonts/GreatVibes-Regular.ttf","Inter":"fonts/Inter-VariableFont-wght-Regular.ttf","Josefin Sans":"fonts/JosefinSans-VariableFont-wght-Regular.ttf","Lato":"fonts/Lato-Bold.ttf","League Gothic":"fonts/LeagueGothic-Regular-VariableFont_wdth.ttf","League Spartan":"fonts/LeagueSpartan-VariableFont-wght-Regular.ttf","LiberationSans":"fonts/LiberationSans-Bold.ttf","Lobster":"fonts/Lobster-Regular.ttf","Lora":"fonts/Lora-Bold.ttf","Manrope":"fonts/Manrope-VariableFont-wght-Regular.ttf","Merienda":"fonts/Merienda-VariableFont_wght.ttf","Merriweather":"fonts/Merriweather-VariableFont-wght-Regular.ttf","Montserrat":"fonts/Montserrat-Bold.ttf","Noto Sans":"fonts/NotoSans-VariableFont-wght-Regular.ttf","Noto Serif":"fonts/NotoSerif-VariableFont_wdth,wght.ttf","Nunito":"fonts/Nunito-VariableFont-wght-Regular.ttf","Open Sans":"fonts/OpenSans-Bold.ttf","Oswald":"fonts/Oswald-Bold.ttf","Pacifico":"fonts/Pacifico-Regular.ttf","Pinyon Script":"fonts/PinyonScript-Regular.ttf","Playfair Display":"fonts/PlayfairDisplay-VariableFont_wght.ttf","Playwrite AT":"fonts/PlaywriteAT-VariableFont_wght.ttf","Playwrite NZ Basic":"fonts/PlaywriteNZBasic-VariableFont_wght.ttf","Prata":"fonts/Prata-Regular.ttf","Quicksand":"fonts/Quicksand-VariableFont-wght-Regular.ttf","Raleway":"fonts/Raleway-VariableFont-wght-Regular.ttf","Road Rage":"fonts/RoadRage-Regular.ttf","Roboto":"fonts/Roboto-Bold.ttf","Roboto Condensed":"fonts/RobotoCondensed-VariableFont_wght.ttf","Roboto Slab":"fonts/RobotoSlab-VariableFont_wght.ttf","Rowdies":"fonts/Rowdies-Bold.ttf","SN Pro":"fonts/SNPro-VariableFont_wght.ttf","Source Serif 4 Variable":"fonts/SourceSerif4Variable-VariableFont-wght-Regular.ttf","SourceCodeVF":"fonts/SourceCodeVF-VariableFont-wght-Regular.ttf","SourceSans3VF":"fonts/SourceSans3VF-VariableFont-wght-Regular.ttf","Tapestry":"fonts/Tapestry-Regular.ttf","TikTok Sans":"fonts/TikTokSans-VariableFont-wght-Regular.ttf","Yeseva One":"fonts/YesevaOne-Regular.ttf"}
const KM_FONTS={"Moul":"fonts-km/Moul-Regular.ttf","Moulpali":"fonts-km/Moulpali-Regular.ttf","Metal":"fonts-km/Metal-Regular.ttf","Odor Mean Chey":"fonts-km/OdorMeanChey-Regular.ttf","Preahvihear":"fonts-km/Preahvihear-Regular.ttf","Koulen":"fonts-km/Koulen-Regular.ttf","Bayon":"fonts-km/Bayon-Regular.ttf","Dangrek":"fonts-km/Dangrek-Regular.ttf","Kdam Thmor Pro":"fonts-km/KdamThmorPro-Regular.ttf","Konkhmer Sleokchher":"fonts-km/KonkhmerSleokchher-Regular.ttf","Bokor":"fonts-km/Bokor-Regular.ttf","Kantumruy Pro":"fonts-km/KantumruyPro_wght.ttf","Noto Sans Khmer":"fonts-km/NotoSansKhmer_wdth_wght.ttf","Koh Santepheap":"fonts-km/KohSantepheap-Bold.ttf","Nokora":"fonts-km/Nokora_wght.ttf","Siemreap":"fonts-km/Siemreap.ttf","Chenla":"fonts-km/Chenla.ttf","Noto Serif Khmer":"fonts-km/NotoSerifKhmer_wdth_wght.ttf","Battambang":"fonts-km/Battambang-Bold.ttf","Suwannaphum":"fonts-km/Suwannaphum-Bold.ttf","Hanuman":"fonts-km/Hanuman_wght.ttf","Content":"fonts-km/Content-Bold.ttf","Khmer":"fonts-km/Khmer.ttf","Taprom":"fonts-km/Taprom-Regular.ttf","Freehand":"fonts-km/Freehand-Regular.ttf","Fasthand":"fonts-km/Fasthand-Regular.ttf","Angkor":"fonts-km/Angkor-Regular.ttf"}
const VN_TO_KM={"Alfa Slab One":"Konkhmer Sleokchher","Anton":"Koulen","Asap Condensed":"Bayon","Barlow Condensed":"Bayon","Fjalla One":"Dangrek","Francois One":"Koulen","League Gothic":"Bokor","League Spartan":"Kdam Thmor Pro","Oswald":"Dangrek","Road Rage":"Angkor","Roboto Condensed":"Bayon","Rowdies":"Konkhmer Sleokchher","Bricolage Grotesque":"Kdam Thmor Pro","Calistoga":"Angkor","Cormorant Garamond":"Metal","Gelasio":"Suwannaphum","Lora":"Battambang","Merriweather":"Noto Serif Khmer","Noto Serif":"Noto Serif Khmer","Playfair Display":"Moul","Prata":"Moulpali","Roboto Slab":"Hanuman","Source Serif 4 Variable":"Noto Serif Khmer","Tapestry":"Odor Mean Chey","Yeseva One":"Preahvihear","Archivo":"Kantumruy Pro","Arimo":"Noto Sans Khmer","Baloo 2":"Koh Santepheap","Be Vietnam Pro":"Kantumruy Pro","Fira Sans":"Nokora","Fredoka":"Koh Santepheap","Inter":"Kantumruy Pro","Josefin Sans":"Chenla","Lato":"Siemreap","LiberationSans":"Noto Sans Khmer","Manrope":"Kantumruy Pro","Montserrat":"Nokora","Noto Sans":"Noto Sans Khmer","Nunito":"Koh Santepheap","Open Sans":"Siemreap","Quicksand":"Chenla","Raleway":"Chenla","Roboto":"Noto Sans Khmer","SN Pro":"Kantumruy Pro","SourceCodeVF":"Kdam Thmor Pro","SourceSans3VF":"Content","TikTok Sans":"Nokora","Allura":"Fasthand","Bad Script":"Freehand","Carattere":"Taprom","Dancing Script":"Taprom","Great Vibes":"Fasthand","Lobster":"Angkor","Merienda":"Freehand","Pacifico":"Taprom","Pinyon Script":"Fasthand","Playwrite AT":"Freehand","Playwrite NZ Basic":"Freehand"}
const VN_FONT_LOWER=Object.fromEntries(Object.entries(VN_FONTS).map(([k,v])=>[k.toLowerCase(),[k,v]]))
const KM_FONT_LOWER=Object.fromEntries(Object.entries(KM_FONTS).map(([k,v])=>[k.toLowerCase(),[k,v]]))
const VN_TO_KM_LOWER=Object.fromEntries(Object.entries(VN_TO_KM).map(([k,v])=>[k.toLowerCase(),v]))
function normHex(v){const m=String(v||'').trim().match(/^#?([0-9a-fA-F]{6})$/);return m?'#'+m[1].toUpperCase():null}
function hexRgba(hex,alpha){const h=String(hex||'#181818').replace('#','');const r=parseInt(h.slice(0,2),16)||0,g=parseInt(h.slice(2,4),16)||0,b=parseInt(h.slice(4,6),16)||0;return 'rgba('+r+','+g+','+b+','+Math.max(0,Math.min(1,alpha)).toFixed(3)+')'}
function optBool(v){if(typeof v==='boolean')return v;if(v===1||v==='1'||v==='true')return true;if(v===0||v==='0'||v==='false')return false;return null}
function resolveFontSpec(reqFont,lang){
 let raw=String(reqFont||'').trim(),def=fontName(lang)
 if(!raw)return {family:def,relPath:null,isDefault:true}
 let low=raw.toLowerCase()
 if(low==='bevietnampro-bold')return lang==='km'?{family:'Kantumruy Pro',relPath:KM_FONTS['Kantumruy Pro'],isDefault:false}:{family:'BeVietnamPro-Bold',relPath:null,isDefault:true}
 if(low==='battambang-bold')return {family:'Battambang-Bold',relPath:null,isDefault:lang==='km',altRel:KM_FONTS['Battambang']}
 if(lang==='km'){
  if(KM_FONT_LOWER[low]){const [fam,rel]=KM_FONT_LOWER[low];return {family:fam,relPath:rel,isDefault:false}}
  const mapped=VN_TO_KM[raw]||VN_TO_KM_LOWER[low]
  if(mapped&&KM_FONTS[mapped])return {family:mapped,relPath:KM_FONTS[mapped],isDefault:false}
 }
 if(VN_FONT_LOWER[low]){const [fam,rel]=VN_FONT_LOWER[low];return {family:fam,relPath:rel,isDefault:false}}
 if(KM_FONT_LOWER[low]){const [fam,rel]=KM_FONT_LOWER[low];return {family:fam,relPath:rel,isDefault:false}}
 return {family:raw,relPath:null,isDefault:false,lookupApi:true}
}
function presetLhScale(style){
 if(!style||typeof style!=='object')return 1
 const cands=[style.line_height_scale,style.advent&&style.advent.line_height_scale,style.noel_vi&&style.noel_vi.line_height_scale,style.noel_km&&style.noel_km.line_height_scale]
 for(const v of cands){const n=Number(v);if(v!==undefined&&v!==null&&v!==''&&Number.isFinite(n)&&n>0)return Math.max(0.55,Math.min(2.4,n))}
 return 1
}
function parseAdj(adj,lang,style){
 const a=adj&&typeof adj==='object'?adj:{}
 const fontSpec=resolveFontSpec(a.font,lang)
 const boldOpt=optBool(a.bold),italicOpt=optBool(a.italic)
 const tc=normHex(a.tc),hc=normHex(a.hc),sc=normHex(a.sc)
 const sw=a.sw!==undefined&&a.sw!==null&&a.sw!==''&&Number.isFinite(Number(a.sw))?Math.max(0,Math.min(24,Number(a.sw))):null
 const strokeOpt=optBool(a.stroke_on)
 const strokeOn=strokeOpt!==null?strokeOpt:((sw!==null||sc!==null)?true:null)
 const bc=normHex(a.bc)
 const bo=a.bo!==undefined&&a.bo!==null&&a.bo!==''&&Number.isFinite(Number(a.bo))?Math.max(0,Math.min(100,Number(a.bo))):null
 const br=a.br!==undefined&&a.br!==null&&a.br!==''&&Number.isFinite(Number(a.br))?Math.max(0,Math.min(36,Number(a.br))):null
 const boxOpt=optBool(a.box)
 const boxOn=boxOpt!==null?boxOpt:((bc!==null||bo!==null)?true:null)
 const adjLh=a.lh!==undefined&&a.lh!==null&&a.lh!==''&&Number.isFinite(Number(a.lh))&&Number(a.lh)>0?Math.max(0.55,Math.min(2.4,Number(a.lh))):1
 const lh=Math.max(0.55,Math.min(2.4,presetLhScale(style)*adjLh))
 const ls=lang==='km'?0:(a.ls!==undefined&&a.ls!==null&&a.ls!==''&&Number.isFinite(Number(a.ls))?Math.max(-6,Math.min(30,Number(a.ls))):0)
 const wrapScale=a.wrap_w!==undefined&&a.wrap_w!==null&&a.wrap_w!==''&&Number.isFinite(Number(a.wrap_w))?Math.max(0.4,Math.min(1.2,Number(a.wrap_w)/85)):1
 const dx=a.dx!==undefined&&a.dx!==null&&a.dx!==''&&Number.isFinite(Number(a.dx))?Number(a.dx):(a.pos_x!==undefined&&a.pos_x!==null&&a.pos_x!==''&&Number.isFinite(Number(a.pos_x))?(Number(a.pos_x)-0.5)*100:0)
 const dy=a.dy!==undefined&&a.dy!==null&&a.dy!==''&&Number.isFinite(Number(a.dy))?Number(a.dy):(a.pos_y!==undefined&&a.pos_y!==null&&a.pos_y!==''&&Number.isFinite(Number(a.pos_y))?(Number(a.pos_y)-0.533)*100:0)
 const scale=a.scale!==undefined&&a.scale!==null&&a.scale!==''&&Number.isFinite(Number(a.scale))&&Number(a.scale)>0?Math.max(0.3,Math.min(2.0,Number(a.scale))):1
 const text=typeof a.text==='string'&&a.text.trim()?a.text.trim():''
 const hasCustomFont=Boolean(a.font&&String(a.font).trim())
 return {fontSpec,font:fontSpec.family,hasCustomFont,bold:boldOpt!==null?boldOpt:true,italic:italicOpt!==null?italicOpt:false,tc,hc,sc,sw,strokeOn,bc,bo,br,boxOn,lh,ls,wrapScale,dx,dy,scale,text}
}
const TEN_FONT_MAP={
 vi:{Lora:'Lora',Dance:'Dancing Script',Lob:'Lobster',Anton:'Anton',Koulen:'Anton',Moul:'Montserrat',Han:'Lora',Bat:'BeVietnamPro-Bold',Be:'BeVietnamPro-Bold'},
 km:{Lora:'Battambang-Bold',Dance:'Taprom',Lob:'Angkor',Anton:'Koulen',Koulen:'Koulen',Moul:'Moul',Han:'Suwannaphum',Bat:'Battambang-Bold',Be:'Kantumruy Pro'}
}
const TEN_STYLE_CODES=[
 ['Lora','Dance'],
 ['Han'],
 ['Dance'],
 ['Moul','Han'],
 ['Anton','Be'],
 ['Moul','Bat'],
 ['Be','Anton','Lob'],
 ['Moul','Han'],
 ['Be'],
 ['Koulen','Bat']
]
function resolveTenStyleFontSpecs(idx,lang){
 const map=TEN_FONT_MAP[lang==='km'?'km':'vi']||TEN_FONT_MAP.vi
 const codes=TEN_STYLE_CODES[idx]||['Be']
 const out=[],seen=new Set()
 for(const code of codes){
  const fam=map[code]||fontName(lang)
  if(seen.has(fam))continue
  seen.add(fam)
  out.push(resolveFontSpec(fam,lang))
 }
 return out
}
function adventSplitWords(str,isKm){
 const clean=String(str||'').trim()
 if(!clean)return []
 const lt=global.ReelsLocaleText
 if(lt&&(isKm||lt.hasKhmer(clean)))return lt.splitWords(clean)
 if(isKm||/[\u1780-\u17FF]/.test(clean)){
  if(typeof Intl!=='undefined'&&typeof Intl.Segmenter==='function'){
   const out=[],seg=new Intl.Segmenter('km',{granularity:'word'})
   for(const p of seg.segment(clean)){
    const s=p.segment;if(!s)continue
    if(/^\s+$/.test(s)){if(out.length>0&&!out[out.length-1].endsWith(' '))out[out.length-1]+=' ';continue}
    if(!p.isWordLike&&out.length>0&&/^[។៕៖ៗ៘៙៚.,!?;:)\]}"'»]+$/.test(s))out[out.length-1]+=s
    else out.push(s)
   }
   return out.length?out:[clean]
  }
 }
 return clean.split(/\s+/).filter(Boolean)
}
function adventJoinTokens(toks,isKm){
 if(!toks.length)return ''
 const hasKm=/[\u1780-\u17FF\u19E0-\u19FF]/.test(toks.join(''))
 if(!hasKm)return toks.join(' ')
 let out=''
 for(let i=0;i<toks.length;i++){
  out+=(i===toks.length-1)?toks[i].trimEnd():toks[i]
 }
 return out
}
function adventSplitGraphemes(str,isKm){
 const lt=global.ReelsLocaleText
 if(lt&&typeof lt.splitGraphemes==='function')return lt.splitGraphemes(str)
 if(isKm&&typeof Intl!=='undefined'&&typeof Intl.Segmenter==='function'){
  return Array.from(new Intl.Segmenter('km',{granularity:'grapheme'}).segment(String(str||'').normalize('NFC')),g=>g.segment)
 }
 return Array.from(String(str||''))
}
function adventWrapText(measureFn,str,maxW,baseSize,opts={}){
 const isKm=Boolean(opts.isKm),maxLines=opts.maxLines||3,maxH=opts.maxH||0,lineRatio=opts.lineRatio||(isKm?1.48:1.18),lhScale=opts.lhScale||1,shrinkFloor=opts.shrinkFloor||0.62,wrapTrigger=opts.singleTolerance||1.22
 const raw=String(str??'')
 let lines
 if(raw.includes('\n')){
  const rawParts=raw.split(/\r?\n/)
  if(opts.singleLine){
   lines=rawParts
  }else{
   const calcH=lns=>{
    let mw0=1
    for(const ln of lns)mw0=Math.max(mw0,measureFn(ln,baseSize))
    let h0=Math.min(baseSize,baseSize*maxW/mw0)
    const sr=(isKm?Math.max(1.48,lineRatio):lineRatio)*lhScale
    if(maxH>0){
     const hf=lns.length===1?1.08:(1.08+(lns.length-1)*sr)
     if(h0*hf>maxH)h0=Math.max(12,maxH/hf)
    }
    return h0
   }
   const keepH=calcH(rawParts),budget=Math.max(rawParts.length,maxLines),splitParts=[]
   for(let pi=0;pi<rawParts.length;pi++){
    const part=rawParts[pi],pw=measureFn(part,baseSize)
    const remain=budget-splitParts.length-(rawParts.length-1-pi)
    if(part.trim()&&(pw>maxW/0.52||(remain>1&&pw>maxW*wrapTrigger))){
     const subMax=Math.max(2,Math.min(maxLines,remain))
     const sub=adventWrapText(measureFn,part,maxW,baseSize,{...opts,singleLine:false,maxLines:subMax})
     splitParts.push(...sub.lines)
    }else splitParts.push(part)
   }
   lines=(splitParts.length>rawParts.length&&calcH(splitParts)>keepH*1.04)?splitParts:rawParts
  }
 }else{
  const singleW=measureFn(raw,baseSize)
  if(opts.singleLine||singleW<=maxW*wrapTrigger||!raw.trim()){
   lines=[raw]
  }else{
   const toks=adventSplitWords(raw,isKm)
   if(toks.length<=1){
    if(singleW>maxW/shrinkFloor){
     const gs=adventSplitGraphemes(raw,isKm)
     lines=[];let cur=''
     for(const ch of gs){
      const cand=cur+ch
      if(cur&&measureFn(cand,baseSize)>maxW/shrinkFloor){lines.push(cur);cur=ch}else cur=cand
     }
     if(cur)lines.push(cur)
    }else lines=[raw]
   }else{
    let best2=null,bestScore=Infinity
    for(let k=1;k<toks.length;k++){
     const l1=adventJoinTokens(toks.slice(0,k),isKm),l2=adventJoinTokens(toks.slice(k),isKm)
     const w1=measureFn(l1,baseSize),w2=measureFn(l2,baseSize)
     const sc=Math.max(w1,w2)+Math.abs(w1-w2)*0.35+(w2>w1?(w2-w1)*0.25:0)
     if(sc<bestScore){bestScore=sc;best2=[l1,l2,Math.max(w1,w2)]}
    }
    if(best2&&(best2[2]<=maxW/shrinkFloor||maxLines<=2)){
     lines=[best2[0],best2[1]]
    }else{
     const targetW=Math.max(maxW,singleW/Math.min(maxLines,3)*1.08)
     lines=[];let curToks=[]
     for(const tok of toks){
      const cand=adventJoinTokens([...curToks,tok],isKm)
      if(curToks.length>0&&measureFn(cand,baseSize)>targetW&&lines.length<maxLines-1){
       lines.push(adventJoinTokens(curToks,isKm))
       curToks=[tok]
      }else curToks.push(tok)
     }
     if(curToks.length)lines.push(adventJoinTokens(curToks,isKm))
     if(lines.length===2&&best2){
      const lw=Math.max(measureFn(lines[0],baseSize),measureFn(lines[1],baseSize))
      if(best2[2]<lw)lines=[best2[0],best2[1]]
     }
    }
   }
  }
 }
 if(!lines.length)lines=['']
 let mw=1
 for(const ln of lines)mw=Math.max(mw,measureFn(ln,baseSize))
 let h=Math.min(baseSize,baseSize*maxW/mw)
 const stepRatio=(isKm?Math.max(1.48,lineRatio):lineRatio)*lhScale
 if(maxH>0){
  const heightFactor=lines.length===1?1.08:(1.08+(lines.length-1)*stepRatio)
  if(h*heightFactor>maxH)h=Math.max(12,maxH/heightFactor)
 }
 mw=1
 for(const ln of lines)mw=Math.max(mw,measureFn(ln,h))
 const step=h*stepRatio
 const totalH=lines.length===1?h:(h+(lines.length-1)*step)
 return {lines,h,mw,step,totalH,text:lines.join('\n')}
}
function adventMapWordsToLines(measureW,wordList,lines,step){
 const safeLines=Array.isArray(lines)&&lines.length?lines:['']
 const lineWidths=safeLines.map(ln=>measureW(ln))
 const mapped=[]
 let atLine=0,atPos=0
 for(const v of (wordList||[])){
  const rawW=String(v.word??''),trimW=rawW.trimEnd()
  let foundLine=-1,foundIdx=-1
  for(let li=atLine;li<safeLines.length;li++){
   const startAt=li===atLine?atPos:0
   let idx=rawW?safeLines[li].indexOf(rawW,startAt):-1
   if(idx<0&&trimW&&trimW!==rawW)idx=safeLines[li].indexOf(trimW,startAt)
   if(idx>=0){foundLine=li;foundIdx=idx;break}
  }
  if(foundLine<0){
   foundLine=Math.min(atLine,safeLines.length-1)
   foundIdx=Math.min(atPos,safeLines[foundLine].length)
  }
  const matchLen=rawW&&safeLines[foundLine].startsWith(rawW,foundIdx)?rawW.length:trimW.length
  const usedStr=safeLines[foundLine].slice(foundIdx,foundIdx+matchLen)
  const cleanWord=usedStr.trimEnd()||trimW||rawW
  atLine=foundLine
  atPos=foundIdx+usedStr.length
  const prefix=safeLines[foundLine].slice(0,foundIdx)
  const lw=lineWidths[foundLine]||0
  const px=measureW(prefix)
  const ww=measureW(cleanWord)
  const yOff=(foundLine-(safeLines.length-1)/2)*step
  mapped.push({...v,word:v.word,displayWord:cleanWord,li:foundLine,lineW:lw,xFromLeft:px,xLeft:px-lw/2,xCenter:px-lw/2+ww/2,w:ww,yOff})
 }
 return {lineWidths,words:mapped}
}
const jobs=new Map,ready=new Set,stills=new Map
function cached(key,make){
 if(!jobs.has(key))jobs.set(key,Promise.resolve().then(make).then(()=>ready.add(key)).catch(e=>{jobs.delete(key);throw e}))
 return jobs.get(key)
}
async function loadFontSpec(spec){
 if(host)return host.font(spec.family,spec.relPath||spec.altRel||null)
 const r2Base=base.replace(/\/advent\/?$/,'/r2/')
 let url=spec.relPath?r2Base+encodeURI(spec.relPath):(spec.isDefault||!spec.lookupApi?base+spec.family+'.ttf':null)
 if(!url&&spec.lookupApi&&typeof fetch==='function'){
  try{
   const resp=await fetch('/api/v1/fonts')
   if(resp.ok){
    const data=await resp.json(),fonts=data&&data.fonts||{},low=spec.family.toLowerCase()
    const entry=fonts[spec.family]||Object.entries(fonts).find(([k])=>k.toLowerCase()===low)?.[1]
    const rel=entry?.all_ttfs?.[0]||entry?.web_ttf
    if(rel)url=r2Base+encodeURI(rel)
   }
  }catch{}
 }
 if(!url)return
 const loaded=await new FontFace(spec.family,'url('+url+')',{weight:'100 900'}).load()
 document.fonts.add(loaded)
}
async function loadFont(lang){
 const spec=resolveFontSpec(null,lang)
 return loadFontSpec(spec)
}
'use strict';
const Carol=(()=>{
const {sin,cos,PI,sqrt,abs,pow,max,min,floor,exp}=Math,T=PI*2
const titles=[['雪落金牌','金箔祷词','丝绒缎带','随声点词','跃动词组','圣诞邮笺','双色切幕','烛光诗行','翻牌祝福','拆礼揭幕'],['积雪红牌','象牙纸签','聚光歌词','交错滑轨','玫瑰念珠','弧面鼓轮','片尾祷文','横向灯带','左右交接','卷轴经文'],['冬青双铃','冰花窗棂','彩灯花枝','金色圣堂','糖杖礼带','星轨金角'],['彗星绕框','飘雪回旋','飞升火星','散景光珠','节庆焰火','金粉涌泉']]
const combos=[[0,0,1],[1,3,0],[2,2,4],[3,5,3],[4,4,5],[5,0,2],[6,2,0],[7,3,2],[8,1,3],[9,4,4],[10,0,1],[11,2,4],[12,5,0],[13,4,3],[14,3,2],[15,1,1],[16,5,5],[17,2,0],[18,0,3],[19,3,5]]
const faces={vi:['BeVietnamPro-Bold','Lora-Bold','Montserrat-Bold'],km:['Battambang-Bold','Suwannaphum-Bold','KantumruyPro_wght']}
const toName=n=>n<0?'关闭':titles[floor(n/10)][n%10]
const code=(i,j)=>'DRFP'[i]+String(j+1).padStart(2,'0')
const cap=t=>min(1,max(0,t)),smooth=t=>cap(t)**3*(10-15*cap(t)+6*cap(t)**2),out=t=>1-(1-cap(t))**4,mod=(v,m)=>(v%m+m)%m
const rand=i=>mod(sin(i*458.142+6.7)*49572.173,1),mix=(a,b,t)=>a+(b-a)*t
const white='#fffaf0',gold='#ffda82',ink='#170d18',cherry='#b3132c'
let c,clock,theta,km,face,rows,beat,cycle,cur,phase,stage,sprites=[],active,roll,sec,raw,prev,idx,rt=false,ov={lh:1,ls:0,wrapScale:1,bold:true,italic:false,tc:null,hc:null,sc:null,sw:null,strokeOn:null,bc:null,bo:null,br:null,boxOn:null}
const CS=720/1080
const cTc=d=>ov.tc||d,cHc=d=>ov.hc||d,cAct=d=>ov.hc||ov.tc||d,cRad=d=>ov.br!=null?ov.br*CS:d,cFill=d=>ov.bc||d
const cBoxOp=fn=>{if(ov.boxOn===false)return;if(ov.bo!=null)layer(0,0,ov.bo/100,fn);else fn()}
function optBox(cx,cy,mw,mh,r=14*CS){
 if(ov.boxOn!==true)return
 const px=24,py=12*(.6+.4*ov.lh)
 box(cx-mw/2-px,cy-mh/2-py,mw+px*2,mh+py*2,cRad(r),hexRgba(ov.bc||'#181818',(ov.bo!=null?ov.bo:85)/100))
}
function layer(x,y,alpha,f,angle=0,sx=1,sy=sx){
 if(alpha<.002||abs(sx)<.00001||abs(sy)<.00001)return
 c.save();c.globalAlpha*=cap(alpha);c.translate(x,y);if(angle)c.rotate(angle);c.scale(sx,sy);f();c.restore()
}
function gradient(x,y,r,b,...a){let g=c.createLinearGradient(x,y,r,b);a.forEach((m,i)=>g.addColorStop(i/(a.length-1),m));return g}
function paint(bg,stroke,w=1){if(bg){c.fillStyle=bg;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}}
function box(x,y,w,h,r,bg,s,d){c.beginPath();c.roundRect(x,y,w,h,r);paint(bg,s,d)}
function rect(x,y,w,h,bg){c.fillStyle=bg;c.fillRect(x,y,w,h)}
function poly(pts,bg,col,width,close=true){c.beginPath();for(const p of pts)c.lineTo(...p);if(close)c.closePath();paint(bg,col,width)}
function line(pts,m,w=1){poly(pts,null,m,w,false)}
function dot(x,y,r,m){c.beginPath();c.arc(x,y,max(.01,r),0,T);paint(m)}
function glow(x,y,r,col='#ffc15577'){
 if(r<=.01)return;let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');rect(x-r,y-r,r*2,r*2,g)
}
function spark(x,y,r,a=1,spin=0,m=white){
 if(r<.2||a<.004)return
 layer(x,y,a,()=>{if(r>4)glow(0,0,r*2.5,'#ffb84785');c.beginPath();c.moveTo(0,-r)
 for(let i=0;i<4;i++){c.quadraticCurveTo(0,0,r,0);c.rotate(PI/2)}
 c.closePath();paint(m)},spin)
}
function art(id,x,y,w,rot=0,anchor=.5){
 let b=sprites[id],h=w*b.height/b.width
 layer(x,y,1,()=>c.drawImage(b,-w/2,-h*anchor,w,h),rot)
}
function shadow(blur=0,dy=0,col='#140009aa'){c.shadowBlur=blur*c.canvas.width/720;c.shadowOffsetY=dy*c.canvas.width/720;c.shadowColor=col}
function clip(x,y,w,h){c.beginPath();c.rect(x,y,w,h);c.clip()}
function ribbonGold(h){return gradient(0,-h/2,0,h/2,'#fff8cb','#fffde6','#ffd768','#e59532','#fff09f')}
function stripe(w,y,p){let x=w*(p*2-1);line([[-w,y],[w,y]],gradient(-w,0,w,0,'#ffc66600',gold,white,gold,'#ffc66600'),1.65);spark(x,y,11,1,.49)}
function arch(points,col,w){c.beginPath();c.moveTo(...points[0]);for(let p of points.slice(1))if(p.length===4)c.quadraticCurveTo(...p);else c.lineTo(...p);paint(null,col,w)}
function snowflake(x,y,r,rot=0){
 layer(x,y,1,()=>{for(let j=0;j<6;j++){c.rotate(PI/3);line([[0,0],[0,r]],'#e9faff',r*.075);line([[-r*.245,r*.77],[0,r*.55],[r*.245,r*.77]],'#dffbff',r*.066);dot(0,r,r*.075,'#fff')}},rot)
}
function stripeAt(x,y,w,p){layer(x,y,1,()=>stripe(w,0,p))}
function ornament(x,y,r,red){
 rect(x-r*.235,y-r-5,r*.47,9,gold)
 let g=c.createRadialGradient(x-r*.34,y-r*.5,0,x,y,r)
 ;(red?['#fffdf8','#ff6d46','#b71625','#54001a']:['#fffef6','#ffdf79','#dea03e','#853309']).forEach((m,i)=>g.addColorStop(i/3,m))
 dot(x,y,r,g);spark(x-2,y-2,r*.64,.78)
}
function bulb(x,y,r,k,side){
 let a=.61+.39*cos(theta*5-k*.69+side)
 let col=['#ff5d48','#ffd881','#76ecca','#ffd356'][mod(k,4)]
 layer(x,y,1,()=>{glow(0,r,3.9*r,col+(a>.53?'6f':'35'));rect(-3,-2,6,7,'#836740');c.beginPath();c.ellipse(0,r*.89,r*.426,r*.715,0,0,T);paint(col);dot(-1,r*.77,1+a*2.45,white)},.19*sin(theta*3+k))
}
function border(s){
 let d=mod(s,1)*3864;return d<662?[29+d,36]:d<1932?[691,36+(d-662)*1208/1270]:d<2594?[691-d+1932,1244]:[29,1244-(d-2594)*1208/1270]
}
function fit(str,size=75,w=550,opts={}){
 const s=String(str??''),isKm=km||/[\u1780-\u17FF]/.test(s)
 if(km)size*=.925
 const safeScale=max(1,ov.scale||1),dxPad=min(96,abs(ov.dx||0)*7.2)
 const effW=opts.ignoreSafeClamp?w*(ov.wrapScale||1):min(w*(ov.wrapScale||1),max(220,(620-2*dxPad-(opts.rotMargin||0))/safeScale))
 const effLs=isKm?0:(ov.ls||0)*CS
 if('letterSpacing' in c)c.letterSpacing=effLs?effLs+'px':'0px'
 const wt=(ov.italic?'italic ':'')+(ov.bold===false?'400 ':'700 ')
 const set=h=>{c.font=wt+h+'px "'+face+'", sans-serif'}
 const meas=(txt,h)=>{set(h);return c.measureText(txt).width}
 const res=adventWrapText(meas,s,effW,size,{
  isKm,maxLines:opts.maxLines||3,maxH:opts.maxH||0,
  singleLine:!!opts.singleLine,singleTolerance:opts.singleTolerance||1.22,
  lhScale:ov.lh||1
 })
 set(res.h)
 const m=c.measureText(res.lines[0])
 return {h:res.h,w:res.mw,b:(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2,lines:res.lines,step:res.step,totalH:res.totalH,text:res.text}
}
function label(str,x,y,col=white,stroke=0,dark=ink){
 const effS=stroke===-1?0:(ov.strokeOn===false?0:(ov.strokeOn===true?(ov.sw!=null?ov.sw*CS:(stroke>0?stroke:5*CS)):stroke))
 const effD=ov.sc||dark
 const s=String(str??'')
 if(s.includes('\n')){
  const lines=s.split(/\r?\n/),fs=parseFloat((c.font.match(/(\d+(?:\.\d+)?)px/)||[])[1]||60),isKm=km||/[\u1780-\u17FF]/.test(s),step=fs*(isKm?1.48:1.18)*(ov.lh||1),y0=y-((lines.length-1)/2)*step
  for(let li=0;li<lines.length;li++){
   if(effS>0){c.strokeStyle=effD;c.lineWidth=effS;c.strokeText(lines[li],x,y0+li*step)}
   c.fillStyle=col;c.fillText(lines[li],x,y0+li*step)
  }
  return
 }
 if(effS>0){c.strokeStyle=effD;c.lineWidth=effS;c.strokeText(s,x,y)}
 c.fillStyle=col;c.fillText(s,x,y)
}
function textplate(str,y,col=white,maxW=551,size=78,stroke=0,opts={}){
 let m=fit(str,size,maxW,opts);label(m.text,0,y+m.b,col,stroke);return m
}
function jewelPlate(w,b,red=true,r=16){
 if(ov.boxOn===false)return
 cBoxOp(()=>{
  const rr=cRad(r)
  let g=cFill(red?gradient(0,-b,0,b,'#f9524b','#cc1224','#ae061d','#730219','#ba0e24'):gradient(0,-b,0,b,'#176857','#0b462f','#003d33','#042829'))
  shadow(18,11);box(-w,-b,w*2,b*2,rr,g,'#ffce80',2.6);shadow()
  box(-w+6,-b+6,w*2-12,b*2-12,max(1,rr-5),null,'#ffeda66e',1.3)
 })
}
function ice(w,b,t=1){
 if(ov.boxOn===false)return
 let a=[],m=[]
 for(let i=-w+6;i<=w-6;i+=2){
  a.push([i,-b+sin(i*.054)*2.3+cos(i*.21)+2])
  m.unshift([i,-b+10+sin(i*.073)*1.6+cos(i*.253)*.87+9*max(0,sin(i*.051))**19])
 }
 layer(0,-9*(1-t),t,()=>{shadow(3,2);poly([...a,...m],gradient(0,-b-2,0,-b+20,'#fff','#fff','#9dd2ef'));shadow()})
}
function words(a,m){
 if(m&&m.lines)return adventMapWordsToLines(t=>c.measureText(t).width,a.words,m.lines,m.step||m.h*1.18)
 let at=0;return {lineWidths:[c.measureText(a.text).width],words:a.words.map(v=>{let i=a.text.indexOf(v.word,at);if(i<0)i=at;at=i+v.word.length
  const lw=c.measureText(a.text).width,px=c.measureText(a.text.slice(0,i)).width,ww=c.measureText(v.word).width
  return {...v,displayWord:v.word,li:0,lineW:lw,xFromLeft:px,xLeft:px-lw/2,xCenter:px-lw/2+ww/2,w:ww,yOff:0}
 })}
}
function karaoke(a,y,m,base,fg,stroke=0){
 label(m.text,0,y+m.b,base,stroke)
 const lines=m.lines||[a.text],step=m.step||m.h*1.18,mapped=words(a,m).words
 for(let li=0;li<lines.length;li++){
  const lw=c.measureText(lines[li]).width,lWords=mapped.filter(v=>v.li===li)
  let x=0
  for(const v of lWords){
   const d=smooth((sec-v.start+.06)/(v.end-v.start+.045))
   if(sec>=v.start-.06)x=v.xFromLeft+d*v.w
  }
  if(x>0){
   const ly=y+(li-(lines.length-1)/2)*step,bandH=max(step*1.06,m.h*1.45*(ov.lh||1)+28)
   const ch=lines.length===1?max(196,bandH+32):max(m.h*1.85,step+24)
   layer(0,0,1,()=>{clip(-lw/2-12,ly-ch/2,x+12+(x>=lw-.2?12:0),ch);label(lines[li],0,ly+m.b,fg,-1)})
  }
 }
}
function overline(a,y,size,maxw,col){
 const m=fit(a.text,size,maxw,{maxH:175})
 optBox(0,y,m.w,m.totalH||m.h)
 const mapped=words(a,m).words
 for(let q of mapped){
  let t=sec-q.start+.19,k=out(t/.313)
  layer(q.xCenter,y+q.yOff+(1-k)*28,cap(t/.16),()=>{shadow(9,5);label(q.displayWord,0,m.b,col,6);shadow()},0,1+.079*sin(PI*k))
 }
}
function hang(w,y,t){
 for(let s of [-1,1]){
  let x=s*w*.792,d=sin(theta*5+s)*.087
  layer(x,y,1,()=>{line([[0,0],[0,55]],gold,2);dot(0,-1,5,'#5a290e');dot(0,-1,3,gold);ornament(0,58,13,s>0)},d+t*s*.16)
 }
}
function paper(w,h,col='#fff4dc'){
 if(ov.boxOn===false)return
 cBoxOp(()=>{
  const rr=cRad(5)
  shadow(19,10);box(-w,-h,2*w,2*h,rr,cFill(col),'#f8ce86',2);shadow()
  box(6-w,6-h,2*w-12,2*h-12,max(1,rr-2),null,'#a87545',1.3)
 })
}
function cueLead(i){
 if(!custom&&!rt)return .22
 const cur=rows[i]
 if(!cur)return .12
 const nxt=rows[i+1]?.start??(rt?cur.end+.24:cycle+rows[0].start)
 const cueDur=max(.2,nxt-cur.start)
 const prevEnd=i>0?rows[i-1].end:cur.start-.22
 const gap=max(0,cur.start-prevEnd)
 return min(.22,cueDur*.14,max(.035,gap+.04))
}
function phrase(n){
 let a=rows[idx],str=a.text,leadIn=cueLead(idx),hasNext=idx+1<rows.length,nextIdx=hasNext?idx+1:0
 let rawNextStart=hasNext?rows[idx+1].start:(rt?a.end+.24:cycle+rows[0].start)
 let isSilenceGap=rt&&(!hasNext||(rawNextStart-a.end)>.40)
 let nextStart=isSilenceGap?(a.end+.24):rawNextStart
 let leadOut=isSilenceGap?0:cueLead(nextIdx),cueDur=max(.2,nextStart-a.start)
 let age=sec-a.start+leadIn,ex=nextStart-sec-leadOut
 let fadeInDur=(custom||rt)?min(.135,max(.035,cueDur*.12)):.135
 let fadeOutDur=isSilenceGap?.22:((custom||rt)?min(.22,max(.035,cueDur*.14)):.22)
 let gapNext=(custom||rt)?((idx===rows.length-1&&rows._contNext)?0:max(0,rawNextStart-a.end)):1,gapPrev=(custom||rt)&&idx>0?max(0,a.start-rows[idx-1].end):1
 let ev=(custom||rt)&&!isSilenceGap&&gapNext<.08?(.48+.52*smooth(ex/fadeOutDur)):smooth(ex/fadeOutDur)
 let enAlpha=(custom||rt)&&gapPrev<.08?(.48+.52*smooth(age/fadeInDur)):smooth((age+((custom||rt)?.04:0))/fadeInDur)
 let en=out(age/.41),rise=age<=0?0:sin(PI*cap(age/.42)),sign=idx%2?1:-1
 const b=(km?81:67)*(.6+.4*(ov.lh||1))
 if(n===8){
  let old=rt?(idx>0?rows[idx-1]:a):rows[mod(idx-1,4)],w=293,mh=max(fit(str,74,524,{maxLines:2}).totalH||74,fit(old.text,74,524,{maxLines:2}).totalH||74),h=max(b+14,mh/2+16),t=cap(age/.46)
  layer(0,0,rt?ev*enAlpha:1,()=>{
   if(ov.boxOn!==false){
    for(let s of [-1,1]){line([[s*223,-217],[s*223,0]],'#f1c673',2.5);spark(s*223,-192,11)}
    cBoxOp(()=>box(-w-10,-h-9,w*2+20,2*h+22,cRad(22),cFill('#281714'),gold,3))
   }
   function half(st,side,sc=1){
    layer(0,0,1,()=>{clip(-w-3,side<0?-h-2:0,2*w+6,h+2)
     if(ov.boxOn!==false)cBoxOp(()=>box(-w,-h,2*w,h*2,cRad(14),cFill(gradient(0,-h,0,h,'#e9bc7c','#ffebbe','#fff8e7','#f9e1b8'))))
     textplate(st,0,cTc('#901831'),524,74,0,{maxLines:2,maxH:h*2-18})
     if(ov.boxOn!==false&&sc<1)rect(-w,-h,2*w,2*h,'rgba(62,19,0,'+(.6*(1-sc))+')')
    },0,1,sc)
   }
   half(str,-1);half(t<.5?old.text:str,1)
   if(t<.5)half(old.text,-1,cos(t*PI));else if(t<1){half(old.text,1);half(str,1,-cos(t*PI))}
   if(ov.boxOn!==false){
    line([[-w,0],[w,0]],'#43150663',1.9)
    for(let s of [-1,1]){box(w*s-9,-18,18,36,5,ov.hc||ribbonGold(31));dot(223*s,-h+12,6,'#82460e')}
   }
   art(8,0,-h-9,153,.031*sin(theta*4))
  })
  return
 }
 if(n===1||n===6||n===7){
  let k=rt?(idx-(idx%2)):(idx<2?0:2),u=rows[k],v=rows[k+1]
  let internalGap=rt&&v&&(v.start-u.end>.40)
  let activeList=internalGap?(idx===k?[u]:[v]):(v?[u,v]:[u])
  let solo=activeList.length===1,firstCue=activeList[0],lastCue=activeList[activeList.length-1]
  let hasPairNext=internalGap?(idx===k?false:(k+2<rows.length)):(k+2<rows.length)
  let rawPairNext=internalGap?(idx===k?(u.end+.24):(k+2<rows.length?rows[k+2].start:v.end+.24)):(k+2<rows.length?rows[k+2].start:(rt?lastCue.end+.24:cycle+rows[0].start))
  let pairGap=rt&&(!hasPairNext||(rawPairNext-lastCue.end)>.40)
  let pairNext=pairGap?(lastCue.end+.24):rawPairNext
  let pairLeadOut=pairGap?0:(hasPairNext?cueLead(k+2):cueLead(0))
  let e=pairNext-sec-pairLeadOut
  let q=smooth(e/(pairGap?.22:((custom||rt)?min(.32,max(.06,(lastCue.end-firstCue.start)*.14)):.32)))
  let firstIdx=(internalGap&&idx===k+1)?k+1:k
  let prevPairGap=rt&&firstIdx>0?max(0,firstCue.start-rows[firstIdx-1].end):1
  let enPair=(rt&&(firstIdx===0||prevPairGap>.40))?smooth((sec-firstCue.start+cueLead(firstIdx))/.16):1
  let f=sec-firstCue.start+cueLead(firstIdx)
  const baseY=(km?75:63)*(ov.lh||1),baseGap=baseY*2
  let m0=n===1?fit(activeList[0].text,73,552,{maxLines:3}):n===6?fit(activeList[0].text,77,494,{maxLines:3}):fit(activeList[0].text,75,554,{maxH:175})
  let m1=solo?m0:(n===1?fit(activeList[1].text,99,552,{maxLines:3}):n===6?fit(activeList[1].text,77,494,{maxLines:3}):fit(activeList[1].text,85,554,{maxH:175}))
  const multi=m0.lines.length>1||(!solo&&m1.lines.length>1)
  let h0=(km?73:61)*(.6+.4*(ov.lh||1)),h1=h0,extra=0
  if(n===6&&multi){
   h0=max(h0,(m0.totalH||m0.h)/2+16);h1=solo?h0:max(h1,(m1.totalH||m1.h)/2+16)
   extra=solo?0:max(0,h0+h1+18-baseGap)
  }else if(multi&&!solo){
   extra=max(0,(m0.totalH+m1.totalH)*.58+(n===7?38:26*(ov.lh||1))-baseGap)
  }
  const ys=solo?[0]:[-baseY-extra*.45,baseY+extra*.55]
  layer(0,-54*(1-q),q*enPair,()=>{
   for(let [j,item] of activeList.entries()){
    let cueI=(internalGap&&idx===k+1)?k+1:(k+j)
    let tt=sec-item.start+cueLead(cueI),p=out(tt/.48),y=ys[j]
    let isAccent=solo?(idx%2===1):j>0
    let itemPrevGap=(rt&&cueI>0)?max(0,item.start-rows[cueI-1].end):1
    let itemFade=(rt&&j===0&&itemPrevGap<.08)?(.48+.52*smooth(tt/.28)):smooth(tt/.28)
    if(n===1){
     layer(0,y+34*(1-p),itemFade,()=>{
      let m=fit(item.text,isAccent?99:73,552,{maxLines:3})
      optBox(0,0,m.w,m.totalH||m.h)
      shadow(17,8);label(m.text,0,m.b,isAccent?(ov.hc||ov.tc||ribbonGold(m.h)):cTc(white),6);shadow()
      let s=cap(tt/1.14),ch=max(158,(m.totalH||m.h)+40)
      layer(0,0,.83,()=>{clip(-m.w/2-8,-ch/2,m.w+16,ch);let x=mix(-m.w*.76,m.w*.76,s)
       label(m.text,0,m.b,gradient(x-72,-40,x+72,40,'#fffde000','#ffffff','#fffde000'),-1)})
     })
    }else if(n===6){
     layer(0,y,smooth(tt/.18),()=>{
      let m=fit(item.text,77,494,{maxLines:3}),w=m.w/2+37,h=j?h1:h0,s=j?1:-1
      layer(0,0,1,()=>{clip(s===1?-w:w-2*w*p,-h-4,2*w*p+1,2*h+8)
       if(ov.boxOn!==false)cBoxOp(()=>box(-w,-h,w*2,h*2,cRad(8),cFill(isAccent?'#fff6de':'#a80b28'),gold,2))
       label(m.text,s*61*(1-p),m.b,isAccent?cAct('#9a071e'):cTc(white))
      })
      spark(s*(2*p-1)*w,0,21*(1-p),1)
     },-.048)
    }else{
     overline(item,y,isAccent?85:75,554,isAccent?cAct('#ffdf80'):cTc(white))
    }
   }
   if(n===1){
    let arcSrc=solo?activeList[0]:activeList[1],arcM=solo?m0:m1
    let r=out((sec-arcSrc.start+.06)/1.1),w=248,arcY=(solo||multi)?ys[solo?0:1]+arcM.totalH/2+44*(ov.lh||1):155*(ov.lh||1),topY=(solo||multi)?ys[0]-m0.totalH/2-36*(ov.lh||1):-139*(ov.lh||1)
    let pts=Array.from({length:91},(_,i)=>[-w+i*w/45,arcY-20*sin(i/90*PI)-i*.155])
    for(let ki=1;ki<91*r&&ki<91;ki++)line([pts[ki-1],pts[ki]],gold,1+5*sin(PI*ki/90))
    spark(...pts[floor(r*90)],18,r?1-.85*r**10:0,theta*2)
    stripeAt(0,topY,135,out(f/.98))
   }
   if(n===7){let v7=out(f/.57),midY=solo?(ys[0]+m0.totalH/2+24):(extra>0?(ys[0]+m0.totalH/2+ys[1]-m1.totalH/2)/2:0),artY=(solo||extra>0)?ys[0]-m0.totalH/2-110:-172;stripeAt(0,midY,206,.5+.45*sin(theta*2));art(12,0,artY+(1-v7)*23,111,.012*sin(theta*3));glow(0,artY-38,44+8*sin(theta*14),'#ff902e77')}
  })
  return
 }
 layer(0,(1-en)*43-(1-ev)*42,ev*enAlpha,()=>{
  if(n===0){
   let m=fit(str,78,508),w=m.w/2+36,hb=m.lines.length>1?max(b,(m.totalH||m.h)/2+16):b
   layer(0,0,1,()=>{jewelPlate(w,hb);ice(w,hb,en);shadow(6,4);karaoke(a,5,m,cTc(white),cHc('#ffdd64'),4);shadow()
    art(8,-w+29,-hb-2,97,-.24-.13*rise)
    hang(w,hb,1-en)
    for(let k=0;k<26;k++){let v=cap(age*1.79-rand(k)*.23)
     if(v<1)dot((rand(k+5)-.5)*1.77*w,-hb-105*(1-v)**2,1+2*rand(k+21),'#fff')}
   },0,.8+.2*en+.035*rise,.88+.12*en+.078*rise)
  }
  if(n===2){
   let m=fit(str,76,475),w=m.w/2+35,hb=m.lines.length>1?max(b,(m.totalH||m.h)/2+16):b
   if(ov.boxOn!==false)for(let s of [-1,1])layer(s*(w-28),18,1,()=>{
    cBoxOp(()=>{
     poly([[0,-hb+4],[92,-hb+12],[65,0],[97,hb],[0,hb+6]],cFill(gradient(0,0,98,0,'#53061a','#ae0820','#620413')),gold,2)
     poly([[0,hb+6],[28,hb-16],[-13,hb-24]],cFill('#490016'))
    })
   },0,s*out(age/.4),1)
   layer(0,0,1,()=>{
    clip(-w*en-4,-hb-5,2*w*en+8,2*hb+10)
    jewelPlate(w,hb,true,8);shadow(6,4);label(m.text,0,m.b,cTc('#fff7d9'));shadow()
    if(ov.boxOn!==false){let x=mix(-w-122,w+122,cap(age/.98));rect(-w,-hb,2*w,2*hb,gradient(x-92,-50,x+92,50,'#fff2c500',ov.hc?ov.hc+'aa':'#ffddad47','#fff2c500'))}
   })
   art(8,0,-hb,144*en,.055*sin(theta*4))
  }
  if(n===3){
   let m=fit(str,74,524),w=m.w/2+38,hb=m.lines.length>1?max(b,(m.totalH||m.h)/2+16):b
   if(ov.boxOn!==false)cBoxOp(()=>box(-w,-hb,w*2,hb*2,cRad(hb),cFill('#100f20ce'),'#ffe6ad60',2))
   const mapped=words(a,m).words,f0=mapped[0]
   let l=f0?f0.xLeft-5:-m.w/2,r=l,hy=f0?f0.yOff:0
   for(let v of mapped){
    let p=smooth((sec-v.start+.139)/.248);l=mix(l,v.xLeft-5,p);r=mix(r,v.xLeft+v.w+5,p);hy=mix(hy,v.yOff,p)
   }
   const ph=m.lines.length>1?min(hb-11,(m.step||m.h*1.18)*.52):hb-11
   if(r>l)box(l,hy-ph,r-l,ph*2,cRad(27),ov.hc||gradient(0,hy-ph,0,hy+ph,'#fff1a3','#ffb33d'))
   label(m.text,0,m.b,cTc(white))
   layer(0,0,1,()=>{clip(l,hy-ph-6,r-l,ph*2+12);label(m.text,0,m.b,ov.hc?'#141414':cTc('#3c190d'),-1)});spark(r,hy-ph+6,12,1,theta)
  }
  if(n===4){
   const isKmStr=km||/[\u1780-\u17FF]/.test(str)
   let lines=a.words.length<=4?a.words:Array.from({length:4},(_,k)=>{let q=a.words.slice(floor(k*a.words.length/4),floor((k+1)*a.words.length/4));return {word:adventJoinTokens(q.map(z=>z.word),isKmStr),start:q[0].start,end:q[q.length-1].end}})
   const wms=lines.map(v=>fit(String(v.word||'').trimEnd(),lines.length<=2?113:93,530,{maxLines:2}))
   const stepY=max(99*(ov.lh||1),max(...wms.map(wm=>wm.totalH||wm.h))+16)
   lines.forEach((v,j)=>{
    let now=sec-v.start+leadIn,into=out(now/.33)
    let isLast=j===lines.length-1
    let leaveAt=isLast?Infinity:max(lines[j+1].start+.04,v.start+.24)
    let leaving=isLast?0:smooth((sec-leaveAt)/.213)
    let y=(j-(lines.length-1)/2)*stepY,wTxt=String(v.word||'').trimEnd()
    layer((1-into)*119*(j%2?-1:1),y,j===0?1:cap((now+.04)/.19),()=>{
     let wm=wms[j]
     optBox(0,0,wm.w,wm.totalH||wm.h)
     shadow(14,7);textplate(wTxt,0,leaving>.5?cTc(white):cAct(j%2?'#ffda4a':'#acffe5'),530,lines.length<=2?113:93,10,{maxLines:2});shadow()
     if(isLast||leaving<.3){let w=wm.w*.5;for(let s of [-1,1])spark(s*(w+29),-9,14,into,theta*2)}
    },(1-into)*sign*.117,.77+.23*into-.205*leaving+.093*sin(PI*into))
   })
  }
  if(n===5){
   let m=fit(str,67,500),w=283,h=m.lines.length>1?max(b+39,(m.totalH||m.h)/2+24):b+39
   paper(w,h);if(ov.boxOn!==false)for(let s of [-1,1]){
    for(let k=-15;k<=15;k++)dot(k*17.5,h*s*.883,1.85,'#ba966e')
    for(let k=-5;k<=5;k++)dot(s*269,k*14,1.85,'#ba966e')
   }
   layer(0,0,1,()=>{clip(-253,-h,509*out(age/.74),h*2);label(m.text,0,m.b,cTc('#70201c'))})
   line([[-128,h-29],[128,h-29]],ov.hc||'#af8345',ov.hc?2.5:1)
   art(17,-240,-h+13,118,-.29)
   let u=out((age-.318)/.24);layer(224,h-10,u,()=>{dot(0,0,41,'#851024');dot(0,0,35,ov.hc||cherry);box(-29,-29,58,58,29,null,'#ffae58',1.6);art(15,0,0,44)},-.36,1.82-.82*u)
  }
  if(n===9){
   let m=fit(str,76,508),w=m.w/2+39,hb=m.lines.length>1?max(b,(m.totalH||m.h)/2+16):b,q=out((age-.087)/.573)
   jewelPlate(w,hb,false,18)
   label(m.text,0,m.b,cTc(white))
   if(ov.boxOn!==false)for(let s of [-1,1])layer(0,0,1,()=>{
    clip(0,-hb-1,w+3,hb*2+2);let x=q*w
    if(x<w){box(x,-hb,w,hb*2,cRad(12),cFill(gradient(0,-hb,0,hb,'#fc4943','#930419','#d7282e')));rect(x,-hb,14,2*hb,ov.hc||gold)}
    for(let k=0;k<13;k++){let r=cap(age*.983-rand(k)*.31)
     spark(w*r*1.09,-sin(r*PI)*(78+rand(k+9)*99)+65*r,3+8*rand(k+4),sin(r*PI),r*4,ov.hc||white)}
   },0,s,1)
   art(8,0,-q*(hb+9),157-35*q,.163*sin(q*PI))
  }
 },n===2?sign*.04+.014*sin(theta*3):n===5?sign*.051+.128*(1-en):0)
}
function marquee(n){
 const y=0
 const envAlpha=rt&&rows.length?smooth((sec-(rows[0].start-.35))/.35)*smooth(((rows[rows.length-1].end+.45)-sec)/.45):1
 if(envAlpha<.002)return
 if(n===17){
  let h=(km?74:61)*(.6+.4*(ov.lh||1))
  layer(0,y,envAlpha,()=>{
   jewelPlate(316,h,false,5);clip(-308,-h,616,h*2)
   const flat=s=>{const t=String(s??'').trim();if(!t)return ' ';return t.includes('\n')?t.replace(/\r?\n+/g,(km||/[\u1780-\u17FF]/.test(t))?'':' '):t}
   let metrics=rows.map(q=>fit(flat(q.text),60,3600,{singleLine:true,ignoreSafeClamp:true}))
   if(rt){
    let offs=[],acc=0
    for(let k=0;k<rows.length;k++){offs.push(acc+metrics[k].w/2);acc+=metrics[k].w+104}
    let ci=0
    for(let k=0;k<rows.length;k++){if(sec>=rows[k].start)ci=k;else break}
    const cStart=rows[ci].start,cEnd=ci+1<rows.length?max(cStart+.2,rows[ci+1].start):max(cStart+.3,rows[ci].end)
    const u=cap((sec-cStart)/(cEnd-cStart)),targetOff=ci+1<rows.length?mix(offs[ci],offs[ci+1],u):offs[ci]+metrics[ci].w*.35*u
    let l=-targetOff
    rows.forEach((a,k)=>{let m=metrics[k];if(l+m.w>-360&&l-60<360){label(m.text,l+m.w/2,m.b,k%2?cAct(gold):cTc(white));spark(l-51,0,17,1,theta*2)}l+=m.w+104})
   }else{
    let w=metrics.reduce((v,m)=>v+m.w+104,0),x=107-mod(sec/cycle,1)*w
    for(let j=-1;j<=1;j++){let l=x+j*w
     rows.forEach((a,k)=>{let m=metrics[k];label(m.text,l+m.w/2,m.b,k%2?cAct(gold):cTc(white));spark(l-51,0,17,1,theta*2);l+=m.w+104})
    }
   }
  });layer(0,0,envAlpha,()=>art(8,0,-h,141,.055*sin(theta*3)));return
 }
 let step=(km?155:132)*(ov.lh||1)
 if(n===12||n===14||n===16)step=(km?148:124)*(ov.lh||1)
 if(n===19){
  step=(km?146:131)*(ov.lh||1)
  layer(0,0,envAlpha,()=>{
   paper(277,step*1.693)
   if(ov.boxOn!==false)for(let s of [-1,1]){
    let y=s*step*1.69;box(-294,y-14,588,28,12,gradient(0,y-14,0,y+14,'#81370d','#ffe4a0','#b36116','#4e1906'))
    for(let k of [-1,1])dot(k*293,y,18,'#b37a39')
   }
  })
 }
 if(n===14){
  let y=-(mod(roll,1)-.5)*step
  layer(0,0,envAlpha,()=>{
   line([[-247,-244],[-247,244]],gradient(0,-244,0,244,'#ffd47100',gold,white,gold,'#ffd47100'),2)
   for(let i=-14;i<15;i++){let b=y+i*step/6;if(abs(b)<238)dot(-247,b,4.7,white)}
  })
 }
 let index=(n===16&&!rt)?4*mod((sec-rows[0].start)/cycle,1):roll
 if(n===19)index=roll
 let list=[]
 if(rt){
  const lo=max(0,floor(index)-3),hi=min(rows.length-1,Math.ceil(index)+3)
  for(let i=lo;i<=hi;i++){
   let d=i-index
   if(abs(d)>2.1)continue
   list.push({d,a:rows[i],i})
  }
 }else{
  for(let i=-2;i<=6;i++){
   let d=i-index
   if(abs(d)>2.1)continue
   list.push({d,a:rows[mod(i,4)],i})
  }
 }
 list.sort((a,b)=>abs(b.d)-abs(a.d))
 for(let {d,a,i} of list){
  let b=abs(d),f=smooth(1-b),v=smooth((1.956-b)/.983)
  if(!v)continue
  let left=i%2?-1:1
  let x=n===13?left*(35+33*b):n===18?left*b*98:0
  let y=d*step
  let sc=.836+.164*f,sy=sc,alpha=envAlpha*v*(.556+.444*f)
  if(n===11){sc=sy=.91+.079*f;alpha=envAlpha*v*(.757+.243*f);y*=.969}
  if(n===12){alpha=envAlpha*v*(.357+.643*f);sc=sy=.76+.24*f}
  if(n===14){sc=sy=1;alpha=envAlpha*v*(.61+.39*f)}
  if(n===15){y=sin(d*.873)*step*1.237;sc=.79+.21*f;sy=sc*max(.141,cos(d*.934))}
  if(n===16){alpha=envAlpha*v*(.68+.32*f);sc=sy=.939+.061*f}
  if(n===19){alpha=envAlpha*smooth((1.646-b)/.514)*(.57+.43*f);sc=sy=1}
  layer(x,y,alpha,()=>{
   let width=n===14?min(448,211+(310-min(96,abs(ov.dx||0)*7.2))/max(1,ov.scale||1)):n===13?451:n===19?479:505
   let m=fit(a.text,(n===14?63:n===16?65:71)*(km?1:.792+.208*f),width,{maxH:step*.92}),w=m.w/2+32,h=step*.469
   if(n===10){
    jewelPlate(w,h,true,17);ice(w,h);shadow(5,4);label(m.text,0,m.b+4,f>.5&&ov.hc?ov.hc:cTc(white),5);shadow()
    if(f>.4)for(let s of [-1,1])spark(s*(w-8),-h+7,13,f,theta*3)
   }
   if(n===11){
    if(ov.boxOn!==false)cBoxOp(()=>box(-w,-h,w*2,h*2,cRad(4),cFill('#fff6e4'),'#722231',2.1))
    label(m.text,0,m.b,f>.48?cAct('#ac1128'):cTc('#25151a'))
    if(ov.boxOn!==false&&f>.01)rect(-w+8,-h+9,5,2*(h-9)*f,cherry)
   }
   if(n===12||n===16){
    optBox(0,0,m.w,m.totalH||m.h)
    shadow(15,7,'#040616');label(m.text,0,m.b,cTc(white),9);shadow()
    layer(0,0,f,()=>{
     if(n===12)karaoke(a,0,m,cTc('#fff9f1'),cHc('#ffdf49'))
     else label(m.text,0,m.b,ov.hc||ov.tc||ribbonGold(m.h))
    })
   }
   if(n===13){
    let l=left<0?-235+w:235-w
    layer(l,0,1,()=>{
     if(ov.boxOn!==false)cBoxOp(()=>box(-w,-h+4,2*w,2*h-8,cRad(22),cFill(left<0?'#115046':'#940d25'),'#ffcf7b',2))
     label(m.text,0,m.b,f>.5&&ov.hc?ov.hc:cTc(white))
     if(f>.5)art(left<0?4:1,left*(w-6),-h+17,65,left*.296)})
   }
   if(n===14){
    dot(-247,0,12,gold);dot(-247,0,8,'#a5192a');if(f>.2){glow(-247,0,38,'#ffc449ad');spark(-247,0,21,f,theta)}
    optBox(m.w/2-211,0,m.w,m.totalH||m.h)
    shadow(8,4);label(m.text,m.w/2-211,m.b,cTc(white),7);shadow()
    layer(0,0,f,()=>label(m.text,m.w/2-211,m.b,cAct('#ffdf79')))
   }
   if(n===15){
    if(ov.boxOn!==false)cBoxOp(()=>box(-283,-h,566,h*2,cRad(22),cFill(gradient(0,-h,0,h,'#6585a7','#192941','#0f182d','#213754')),gold,2))
    for(let s of [-1,1])dot(s*268,0,4,gold)
    label(m.text,0,m.b,f>.46?(ov.hc||ov.tc||ribbonGold(m.h)):cTc(white))
   }
   if(n===18){
    layer(0,0,1,()=>{
     if(ov.boxOn!==false)cBoxOp(()=>box(-w,-h+3,w*2,h*2-6,cRad(h),cFill('#1d1021ca'),'#ffe1b08a',1.9))
     label(m.text,0,m.b,cTc(white))
     layer(0,0,f,()=>{clip(-w,-h,w*2*f,h*2);if(ov.boxOn!==false)box(-w,-h+3,w*2,h*2-6,cRad(h),ov.hc||'#ffdc73');label(m.text,0,m.b,ov.hc?'#141414':(ov.tc&&!ov.hc?ov.tc:'#480d11'))})
    })
   }
   if(n===19){
    label(m.text,0,m.b,cTc('#4b2514'))
    layer(0,0,f,()=>{label(m.text,0,m.b,cAct(cherry));line([[-w+31,h-4],[w-31,h-4]],'#b83d2b',2)})
   }
  },n===13?.023*left:n===18?left*b*.071:0,sc,sy)
 }
 if(n===12||n===16)layer(0,0,envAlpha,()=>{for(let s of [-1,1])stripeAt(0,s*step*.543,267,.5+.46*sin(theta*2+s))})
 if(n===19)layer(0,0,envAlpha,()=>art(8,0,-step*1.679,148,.041*cos(theta*3)))
}

const more=[['圣火铸字','天幕启封','圣痕重音','破晓双行','金线祈祷','荣光印章'],['光墙推进','圣阶升降','赤金领读','圣卷对开','星轨接句','十字接力'],['烈焰圣架','蓝焰穹顶','红金圣幡','玫瑰花窗','圣翼流光','晨曦山巅'],['金焰冲顶','雷光传导','圣火陨落','星屑聚架','羽光环流','破晓飞金']]
more.forEach((v,k)=>titles[k].push(...v))
for(let k=0;k<12;k++)combos.push([20+k,6+k%6,6+(k+(k>5?2:0))%6])
const groupId=n=>n<20?floor(n/10):floor((n-20)/6)
const localId=n=>n<20?n%10:10+(n-20)%6
const subAt=(tab,i)=>i<10?tab*10+i:20+tab*6+i-10
let crest,force=1
function shineCross(x,y,h,col='#ffe783',a=1,rot=0){
 layer(x,y,a,()=>{
  let g=gradient(0,-h*.34,0,h*.66,col,white,col)
  glow(0,0,h*.55,col+'57');box(-h*.057,-h*.34,h*.114,h,.04*h,g);box(-h*.312,-.049*h,h*.624,h*.107,.036*h,g)
 },rot)
}
function lens(x,y,w,col,a=1){
 layer(x,y,a,()=>{glow(0,0,w*.43,col+'54');layer(0,0,1,()=>glow(0,0,w,col+'77'),0,1,.048)
 line([[-w,0],[w,0]],gradient(-w,0,w,0,col+'00',col,white,col,col+'00'),1.9)
 spark(0,0,w*.114,.94)
 })
}
function pathBeam(pts,p,m='#ffb83f',size=4){
 let l=[0]
 for(let i=1;i<pts.length;i++)l.push(l[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]))
 const total=l.at(-1)
 let pt=x=>{x=cap(x)*total;let k=1;while(k<l.length-1&&x>l[k])k++
 let u=(x-l[k-1])/(l[k]-l[k-1]||1);return pts[k].map((a,j)=>mix(pts[k-1][j],a,u))}
 let head=pt(p)
 for(let k=0;k<17;k++){let s=1-k/17,b=pt(p-.011*k)
  line([b,pt(p-.011*(k+1))],m,max(.45,size*s));glow(...b,size*(2+s),m+'50')}
 glow(...head,33,m+'b5');spark(...head,17,1,theta*2)
}
function halo(x,y,r,col,n=44){
 layer(x,y,1,()=>{
  glow(0,0,r*1.56,col+'59')
  for(let i=0;i<n;i++){
   c.rotate(T/n)
   let l=r*(.7+.41*rand(i)+.09*cos(theta*4+i)+.15*beat)
   poly([[-r*.035,0],[0,-l],[r*.051,0]],gradient(0,0,0,-l,col+'a8',col+'08'))
  }
 },theta*T*10/n/T)
}
function circ(x,y,r,col,width,start=0,end=T){
 c.beginPath();c.arc(x,y,r,start,end);paint(null,col,width)
}
function crossWords(n){
 const j=n-20,a=rows[idx]
 if(j>=6)return scrollX(j)
 const leadIn=cueLead(idx),hasNext=idx+1<rows.length,nextIdx=hasNext?idx+1:0
 const rawNextStart=hasNext?rows[idx+1].start:(rt?a.end+.24:cycle+rows[0].start)
 const isSilenceGap=rt&&(!hasNext||(rawNextStart-a.end)>.40)
 const nextStart=isSilenceGap?(a.end+.24):rawNextStart
 const leadOut=isSilenceGap?0:cueLead(nextIdx),cueDur=max(.2,nextStart-a.start)
 const age=sec-a.start+leadIn,end=nextStart-leadOut-sec,t=out(age/.37)
 const fadeInDur=(custom||rt)?min(.115,max(.035,cueDur*.12)):.115
 const fadeOutDur=isSilenceGap?.22:((custom||rt)?min(.176,max(.035,cueDur*.14)):.176)
 const gapNext=(custom||rt)?((idx===rows.length-1&&rows._contNext)?0:max(0,rawNextStart-a.end)):1,gapPrev=(custom||rt)&&idx>0?max(0,a.start-rows[idx-1].end):1
 const exit=(custom||rt)&&!isSilenceGap&&gapNext<.08?(.48+.52*smooth(end/fadeOutDur)):smooth(end/fadeOutDur)
 const enter=(custom||rt)&&gapPrev<.08?(.48+.52*cap(age/fadeInDur)):cap((age+((custom||rt)?.04:0))/fadeInDur)
 const h=(km?83:69)*(.6+.4*(ov.lh||1))
 layer(0,0,exit*enter,()=>{
  let m=fit(a.text,82,523),w=m.w/2+29,halfH=m.lines.length>1?max(h,(m.totalH||m.h)/2+16):h
  if(j===0){
   let q=out(age/.62)
   if(ov.boxOn!==false)for(let s of [-1,1])layer(0,0,1,()=>{
    cBoxOp(()=>{
     poly([[0,-halfH],[w*q-12,-halfH],[w*q,0],[w*q-12,halfH],[0,halfH]],cFill(gradient(0,0,w,0,'#280b12e6','#601620d6','#b53407b0')))
     line([[0,-halfH],[w*q-12,-halfH],[w*q,0],[w*q-12,halfH],[0,halfH]],gold,2.2)
    })
    spark(w*q,0,18,1,theta)
   },0,s,1)
   layer(0,0,1,()=>{clip(-w*q,-halfH,2*w*q,halfH*2);shadow(11,6);karaoke(a,0,m,cTc(white),cHc('#ffdb65'),6);shadow()})
   for(let i=0;i<42;i++){
    let u=cap(age*1.19-rand(i)*.144),x=(i%2?1:-1)*w*(.17+.88*out(u)),y=sin(PI*u)*(rand(i+3)-.5)*353
    spark(x,y,3+8*rand(i+6),1-u,u*4)
   }
   shineCross(0,-halfH-22,57,gold);lens(0,-halfH,169,'#ffb338',.91)
  }
  if(j===1){
   let q=smooth(age/.482)
   layer(0,0,1,()=>{
    optBox(0,0,m.w,m.totalH||m.h)
    shadow(12,6);label(m.text,0,m.b,cTc('#f5fdff'),8,'#102039');shadow()
    layer(0,0,1,()=>{let v=mix(-w,w,out(age/1.65));clip(-w,-halfH,v+w,halfH*2);label(m.text,0,m.b,cAct('#88ebff'),-1)})
    for(let s of [-1,1]){
     let x=s*(w*q);let w0=w*(1-q)
     if(w0>.1)box(min(x,s*w),-halfH,w0,2*halfH,2,gradient(0,-halfH,0,halfH,'#143573','#08172d','#195782'))
     layer(x,0,1,()=>{line([[0,-halfH],[0,halfH]],'#a9fbff',4);lens(0,0,44+62*(1-q),'#64bcff')})
    }
   })
   for(let i=0;i<21;i++){let k=i/20,v=1-abs(k-.5)*1.43
    let s=12+26*v*(.5+.5*cos(theta*13+i))**3
    line([[(k-.5)*214,halfH+33-s/2],[(k-.5)*214,halfH+33+s/2]],'#8defff',4)}
  }
  if(j===2){
   let ws=words(a,m).words,stem=m.w*.5,wh=m.lines.length>1?min(h,(m.step||m.h*1.18)*.46):h
   for(let vi=0;vi<ws.length;vi++){
    let v=ws[vi],holdEnd=vi===ws.length-1?max(a.end,v.start+.28):max(v.end,v.start+.28)
    let dt=sec-v.start+.155,k=out(dt/.323),q=smooth((holdEnd-sec+.25)/.25)
    layer(v.xCenter,v.yOff-34*(1-k),cap(dt/.139),()=>{
     if(ov.boxOn!==false)layer(0,0,q,()=>{cBoxOp(()=>box(-v.w/2-6,-wh+10,v.w+12,2*wh-20,cRad(7),cFill('#b90824'),gold,1.65))},-.034)
     shadow(9,4);label(v.displayWord,0,m.b,q>.52?cTc(white):cAct(white),q>.52?1:6);shadow()
     if(q>.42)spark(v.w*.47,wh-13,13,q,theta)
    },0,1+.15*sin(k*PI))
   }
   stripe(stem,halfH+11,cap((sec-a.start)/max(.05,a.end-a.start)))
   shineCross(0,-halfH-27,61,'#ffebbc')
  }
  if(j===3){
   const isKmStr=km||/[\u1780-\u17FF]/.test(a.text)
   let parts
   if(a.text.includes('\n')){
    parts=a.text.split(/\r?\n/).filter(Boolean)
    if(parts.length>2)parts=[parts.slice(0,Math.ceil(parts.length/2)).join('\n'),parts.slice(Math.ceil(parts.length/2)).join('\n')]
   }else{
    let l=adventSplitWords(a.text,isKmStr),h0=Math.ceil(l.length/2)
    parts=l.length>1?[adventJoinTokens(l.slice(0,h0),isKmStr),adventJoinTokens(l.slice(h0),isKmStr)]:l
   }
   let pms=parts.map((pt,k)=>fit(pt,k?99:84,534,{maxLines:2}))
   let gap=parts.length>1?max(58*(ov.lh||1),(pms[0].totalH+pms[1].totalH)*.28+18):0
   for(let k=0;k<parts.length;k++){
    let v=out((age-k*.076)/.411),s=k?1:-1,y=parts.length>1?s*gap:0
    layer(s*169*(1-v),y,v,()=>{
     let pm=fit(parts[k],k?99:84,534,{maxLines:2});optBox(0,0,pm.w,pm.totalH||pm.h)
     shadow(11,6);label(pm.text,0,pm.b,k?cAct('#ffdc74'):cTc(white),8);shadow()
    },s*(1-v)*.142)
   }
   if(parts.length>1)lens(0,0,182*t,'#ffb932',.88)
   else stripe(w,halfH+9,cap(age/1.16))
  }
  if(j===4){
   let u=out(age/.93)
   optBox(0,0,m.w,m.totalH||m.h)
   shadow(14,7);label(m.text,0,m.b,cTc('#ffe3ad'),8);shadow()
   layer(0,0,1,()=>{clip(-w,-halfH,2*u*w,halfH*2);label(m.text,0,m.b,cAct(white),-1)})
   let x=w*(2*u-1),y=halfH-9*sin(PI*u)
   arch([[-w,halfH],[mix(-w,x,.5),halfH-18*u,x,y]],gold,4)
   shineCross(x,y-24,53,gold);lens(x,y,61+37*(1-u),gold)
   for(let i=0;i<24;i++){let p=mod(age+rand(i),1);spark(x-p*51,y+34*p*sin(i),6*(1-p),1-u**5)}
  }
  if(j===5){
   let v=out(age/.29),g=gradient(0,-halfH,0,halfH,'#fffce2','#f9e4ab','#d09636')
   layer(0,0,1,()=>{
    let pts=[[-w,-halfH+21],[-w+21,-halfH],[w-21,-halfH],[w,-halfH+21],[w,halfH-21],[w-21,halfH],[-w+21,halfH],[-w,halfH-21]]
    if(ov.boxOn!==false)cBoxOp(()=>{
     shadow(13,6);poly(pts,cFill(g),'#fff6bb',3);shadow();layer(0,0,1,()=>poly(pts,null,'#872720',2),0,.967,.89)
    })
    label(m.text,0,m.b,cTc('#670f1b'))
    dot(0,-halfH,31,ov.hc||'#7c0a1c');circ(0,-halfH,30,ov.hc||gold,3);shineCross(0,-halfH-5,36,ov.hc||'#ffe783')
   },(v-1)*.168,1.33-.33*v+.035*sin(v*PI))
   let p=cap(age/.613);layer(0,0,1-p,()=>{c.scale(1,.37);circ(0,0,w*(.28+out(p)),gold,3)})
  }
 })
}
function scrollX(j){
 const g=(km?154:135)*(ov.lh||1),yellow='#ffdc72'
 const envAlpha=rt&&rows.length?smooth((sec-(rows[0].start-.35))/.35)*smooth(((rows[rows.length-1].end+.45)-sec)/.45):1
 if(envAlpha<.002)return
 let list=[]
 if(rt){
  const lo=max(0,floor(roll)-3),hi=min(rows.length-1,Math.ceil(roll)+3)
  for(let k=lo;k<=hi;k++)if(abs(k-roll)<2.14)list.push(k)
 }else{
  for(let k=-2;k<7;k++)if(abs(k-roll)<2.14)list.push(k)
 }
 layer(0,0,envAlpha,()=>{
  if(j===6){
   for(let s of [-1,1]){let y=s*g*.538;line([[-265,y],[265,y]],'#ffd475',2);lens(245*sin(theta*2)*s,y,113,'#ffac20')}
   glow(0,0,303,'#ff8f132c')
  }
  if(j===9){
   if(ov.boxOn!==false)for(let s of [-1,1])layer(0,0,1,()=>{
    cBoxOp(()=>{
     let m=gradient(0,0,272,0,'#b5884b','#fcdea1','#fff8da','#efd5a1')
     poly([[0,-206],[63,-225],[232,-225],[279,-211],[279,215],[163,201],[0,221]],cFill(m),'#e4b764',4)
     arch([[0,207],[110,174,273,205]],'#a67735',2)
    })
   },0,s,1)
   shineCross(0,-234,82);lens(0,-199,90,gold)
  }
  if(j===10){
   for(let s of [-1,1])arch([[s*279,-239],[s*370,0,s*279,239]],gold,2)
  }
  if(j===11){
   for(let s of [-1,1])layer(s*268,0,1,()=>{rect(-3,-219,6,438,gradient(0,-219,0,219,'#fff30000','#ffd561','#fff30000'));shineCross(0,0,59,gold)})
  }
  for(let k of list.sort((a,b)=>abs(b-roll)-abs(a-roll))){
   let d=k-roll,b=abs(d),f=smooth(1-b),a=rt?rows[k]:rows[mod(k,4)],s=k%2?-1:1,u=1-f
  let y=d*g,x=0,angle=0,scale=.79+.21*f,opacity=smooth((2.03-b)/.93)*(.534+.466*f)
  if(j===7){y=d*g*.98-25*b;x=37*d;scale=1-d*.071-.16*u;angle=.033*d}
  if(j===8){y=d*g*.98;x=s*67*u;angle=-.038}
  if(j===9){y=d*123*(ov.lh||1);opacity=smooth((1.56-b)/.516)*(.59+.41*f);scale=.82+.18*f}
  if(j===10){x=sin(d*1.57)*49;y=sin(d*.764)*g*1.55;angle=d*.068}
  if(j===11){x=s*u*29;y=d*g*.91}
  layer(x,y,opacity,()=>{
   let m=fit(a.text,69,j===11?462:j===9?465:504,{maxH:g*.92}),h=g*.444,w=m.w/2+23
   if(j===6){
    optBox(0,0,m.w,m.totalH||m.h)
    shadow(12,6);label(m.text,0,m.b,cTc(white),8);shadow()
    layer(0,0,f,()=>karaoke(a,0,m,cTc(yellow),cAct('#fff5d8')))
   }
   if(j===7){
    let r=277
    if(ov.boxOn!==false)cBoxOp(()=>{
     poly([[-r,h-8],[r,h-8],[r-8,h+8],[-r+8,h+8]],'#0f254c')
     poly([[-r+16,-h],[r-16,-h],[r,h],[-r,h]],cFill(gradient(0,-h,0,h,'#103453ee','#0c1831ef','#1a5382e8')),'#8dcfff',2)
    })
    label(m.text,0,m.b,f>.5&&ov.hc?ov.hc:cTc(white))
    if(f>.1)lens(0,h,227,'#72eeff',f)
   }
   if(j===8){
    if(ov.boxOn!==false)cBoxOp(()=>box(-w,-h,w*2,h*2,cRad(6),cFill('#fff4d6')))
    label(m.text,0,m.b,cTc('#3a1813'))
    layer(0,0,1,()=>{clip(-w,-h,w*2*f,h*2);if(ov.boxOn!==false)box(-w,-h,w*2,h*2,cRad(6),ov.hc&&!ov.bc?ov.hc:cFill('#bb0c26'),gold,4);label(m.text,0,m.b,cAct(white))})
    if(f>.66)shineCross(-w+4,-h+6,47)
   }
   if(j===9){
    if(ov.boxOn!==false)cBoxOp(()=>box(-w,-h+7,2*w,2*h-14,cRad(2),cFill('#f9e9c3f0')))
    label(m.text,0,m.b,cTc('#412015'))
    layer(0,0,f,()=>{label(m.text,0,m.b,cAct('#a30d20'));line([[-w+20,h-13],[w-20,h-13]],'#b17e40',1.6)})
   }
   if(j===10){
    optBox(0,0,m.w,m.totalH||m.h)
    shadow(9,6);label(m.text,0,m.b,cTc(white),9);shadow()
    layer(0,0,f,()=>{label(m.text,0,m.b,ov.hc||ov.tc||ribbonGold(m.h));for(let z of [-1,1])spark(z*(w+10),0,19,1,theta)})
    for(let z of [-1,1])dot(-x+z*(314-abs(y)*.146),0,6,gold)
   }
   if(j===11){
    if(ov.boxOn!==false)cBoxOp(()=>box(-w,-h,w*2,h*2,cRad(8),cFill('#120e17b5')))
    let v=f*.5,len=v*w*2
    if(ov.boxOn!==false)for(let z of [-1,1])layer(0,0,f,()=>{rect(-w,-h,len,h*2,ov.hc||gradient(-w,0,0,0,'#e69922','#ffdf74'))},0,z,1)
    label(m.text,0,m.b,cTc(white))
    if(len>.5)layer(0,0,f,()=>{
     c.beginPath()
     if(f>=.999){c.rect(-w-4,-h-4,w*2+8,h*2+8)}
     else{c.rect(-w-4,-h-4,len+4,h*2+8);c.rect(w-len,-h-4,len+4,h*2+8)}
     c.clip()
     label(m.text,0,m.b,ov.hc?'#141414':(ov.tc&&!ov.hc?ov.tc:'#31130b'))
    })
   }
   },angle,scale,scale*(j===7?.79+.21*f:1))
  }
 })
}

async function prepare(){
 const [n,h,z]=await Promise.all(['noel.png','holy.png','crest.png'].map(image));crest=z
 const coords=[[6,18,425,405],[433,22,826,410],[849,5,1243,414],[0,435,418,831],[439,429,811,826],[864,416,1229,835],[4,841,411,1242],[415,864,829,1211],[831,912,1254,1203],[6,48,426,391],[472,1,780,418],[838,22,1247,406],[15,425,402,823],[409,491,839,795],[913,422,1171,821],[9,830,403,1245],[411,829,842,1231],[846,836,1254,1249]]
 sprites=coords.map(([x,y,a,b],i)=>{let im=create(a-x,b-y);im.getContext('2d').drawImage(i<9?n:h,-x,-y);return im})
}
function render(canvas,time,opt={}){
 c=canvas.getContext('2d')
 const {lang='vi',font=0,sub=20,edge=6,fx=6,background=true,scale=1,y=682,cues=(sub>=20?prayers:lyrics)[lang],duration=8,adj=currentAdj,realTime=false}=opt
 ov=adj||{};rt=Boolean(realTime)
 rows=cues;face=currentFont;km=lang==='km'
 if(rt){
  cycle=rows.length?max(duration,rows[rows.length-1].end+.5):duration
  sec=time;clock=time;theta=T*clock/8
 }else{
  cycle=duration;sec=mod(time,duration);clock=sec*8/duration;theta=T*clock/8
  if(!opt.cues&&sec<rows[0].start-.22)sec+=duration
 }
 idx=0;for(let i=0;i<rows.length;i++)if(sec>=rows[i].start-cueLead(i))idx=i
 roll=0
 if(rt){
  for(let i=1;i<rows.length;i++)roll+=smooth((sec-rows[i].start+.552)/.61)
 }else{
  for(let i=1;i<=4;i++){
   let t=i===4?duration+rows[0].start:rows[i].start
   roll+=smooth((sec-t+.552)/.61)
  }
  if(idx===0)roll-=1-smooth((sec-rows[0].start+.552)/.61)
 }
 beat=rt?rows.reduce((sum,z)=>{const dt=sec-z.start+.076;return dt>=0?max(sum,exp(-dt*5.1)):sum},0):rows.reduce((sum,z)=>max(sum,exp(-mod(sec-z.start+.076,cycle)*5.1)),0)
 c.save();c.setTransform(canvas.width/720,0,0,canvas.height/1280,0,0)
 c.clearRect(0,0,720,1280);c.textAlign='center';c.lineJoin='round';c.lineCap='round'
 if(background){c.drawImage(stage,0,0,720,1280);rect(0,0,720,1280,gradient(0,0,0,1280,'#04102425','#05102538','#0b020fbd','#14041097','#0e030513'))}
 if(sub>=0&&rows.length)layer(360,y,1,()=>sub>=20?crossWords(sub):sub<10?phrase(sub):marquee(sub),0,scale)
 if('letterSpacing' in c)c.letterSpacing='0px'
 c.restore()
}
return {groupId,localId,subAt,titles,combos,faces,toName,code,prepare,render}
})()

const Ring=(()=>{'use strict';
const W=1080,H=1920,TAU=2*Math.PI,{sin,cos,abs,pow,PI}=Math;
const sat=x=>Math.max(0,Math.min(1,x)),ease=x=>sat(x)**3*(10-15*sat(x)+6*sat(x)**2),out=x=>1-(1-sat(x))**4,rand=k=>((sin(k*491.312+1)*41352.27)%1+1)%1;
const faces={vi:['BeVietnamPro-Bold','Lora-Bold','Montserrat-Bold'],km:['Battambang-Bold','Suwannaphum-Bold','KantumruyPro_wght']};
let frames=[],bg,ctx,lang,km,font,fps=30,rows,style,rt=false,rv={lh:1,ls:0,wrapScale:1,bold:true,italic:false,tc:null,hc:null,sc:null,sw:null,strokeOn:null,bc:null,bo:null,br:null,boxOn:null};
const rTc=d=>rv.tc||d,rHc=d=>rv.hc||d,rAct=d=>rv.hc||rv.tc||d,rRad=d=>rv.br!=null?rv.br:d,rFill=d=>rv.bc||d
const rBoxOp=fn=>{if(rv.boxOn===false)return;if(rv.bo!=null)wrap(0,0,rv.bo/100,fn);else fn()}
function rOptBox(cx,cy,mw,mh,r=16){
 if(rv.boxOn!==true)return
 const px=34,py=18*(.6+.4*(rv.lh||1))
 ctx.save();ctx.beginPath();ctx.roundRect(cx-mw/2-px,cy-mh/2-py,mw+px*2,mh+py*2,rRad(r))
 ctx.fillStyle=hexRgba(rv.bc||'#181818',(rv.bo!=null?rv.bo:85)/100);ctx.fill();ctx.restore()
}
async function prepare(){
 for(let i=0;i<120;i+=(host?4:10))await Promise.all(Array.from({length:host?4:10},async(_,j)=>{frames[i+j]=await image('b/'+String(i+j).padStart(3,'0')+'.webp')}))
}
function pen(c,w){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke()}
function line(pts,c,w){ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));pen(c,w)}
function fill(c){ctx.fillStyle=c;ctx.fill()}
function grad(x,y,a,b,...cols){let g=ctx.createLinearGradient(x,y,a,b);cols.forEach((c,i)=>g.addColorStop(i/(cols.length-1),c));return g}
function wrap(x,y,alpha,fn){if(alpha<.001)return;ctx.save();ctx.translate(x,y);ctx.globalAlpha*=sat(alpha);fn();ctx.restore()}
function glow(x,y,r,color){let g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'rgba(255,146,33,0)');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)}
function spark(x,y,r,a,spin=0){
 if(a<.003)return
 wrap(x,y,a,()=>{glow(0,0,r*2,'#ffad36cc');ctx.rotate(spin);ctx.beginPath()
 for(let j=0;j<8;j++){let d=(j%2?.152:1)*r;ctx.lineTo(d*cos(PI*j/4)*.8,d*sin(PI*j/4))}
 fill('#fffbdc')})
}
function shadow(b=0,y=0,c='#190204a8'){ctx.shadowColor=c;ctx.shadowBlur=b*ctx.canvas.width/W;ctx.shadowOffsetY=y*ctx.canvas.width/W}
function fest(t){
 let u=t*TAU/8;
 wrap(540,459,1,()=>{glow(0,-36,492,'#fcac4433');for(let i=0;i<12;i++){
 ctx.rotate(PI/6);ctx.beginPath();ctx.moveTo(-16,0);ctx.lineTo(-53,-416);ctx.lineTo(53,-416);ctx.lineTo(16,0);fill(grad(0,0,0,-416,'#ffc36a18','#ffbb4800'))}})
 for(let i=0;i<118;i++){
 let z=rand(i+7),x=rand(i)*W+42*sin(u*(1+i%3)+i),y=((rand(i+181)+t*(1+i%2)/8)%1)*H;
 let a=(.52+.4*sin(u*3+i))*(y>762&&y<1400?.22:.82);
 wrap(x,y,a,()=>{let r=1+4.8*z**3;ctx.beginPath();ctx.arc(0,0,r,0,TAU);fill(i%3?'#fffbdf':'#ffbc5e');if(z>.78)glow(0,0,5*r,'#ffdf9b64')})
 }
 for(let [time,s,p] of hits){
  let age=(t-time+4)%4;if(age>1.56)continue
  let x=540+s*215,y=565;
  wrap(x,y,(1-age/1.56)**2,()=>{
   ctx.globalCompositeOperation='lighter'
   for(let i=0;i<26;i++){
    let d=rand(i*78+time),a=d*3.4-.43,r=(48+rand(i+time)*344)*out(age/1.85);
    spark(s*(r*cos(a)+age*44),r*sin(a)+age*age*132,(3+9*rand(i+19)),.66+.34*cos(age*11+i),age+i)
   }
  })
 }
 let im=frames[Math.floor(t*30+1e-5)%120];
 ctx.drawImage(im,145,127,790,632);
 for(let [time,s] of hits){
  let age=(t-time+4)%4;
  if(age<.39){spark(540+s*(248+sin(age*11)*44),535+sin(age*10)*28,38*sin(PI*age/.39),.95,age*3)}
 }
}
function setup(text,max=854,size=110,opts={}){
 const s=String(text??''),isKm=km||/[\u1780-\u17FF]/.test(s)
 const safeScale=Math.max(1,rv.scale||1),dxPad=Math.min(144,abs(rv.dx||0)*10.8)
 const effMax=Math.min(max*(rv.wrapScale||1),Math.max(360,(940-2*dxPad-(opts.rotMargin||0))/safeScale))
 const effLs=isKm?0:(rv.ls||0)
 if('letterSpacing' in ctx)ctx.letterSpacing=effLs?effLs+'px':'0px'
 const wt=(rv.italic?'italic ':'')+(rv.bold===false?'400 ':'700 ')
 const set=h=>{ctx.font=wt+h+'px "'+font+'", sans-serif'}
 const meas=(txt,h)=>{set(h);return ctx.measureText(txt).width}
 const res=adventWrapText(meas,s,effMax,size,{
  isKm,maxLines:opts.maxLines||3,maxH:opts.maxH||0,
  singleLine:!!opts.singleLine,singleTolerance:opts.singleTolerance||1.22,
  lineRatio:isKm?1.48:1.18,lhScale:rv.lh||1
 })
 set(res.h)
 const m=ctx.measureText(res.lines[0])
 return {w:res.mw,h:res.h,base:(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)*.5,lines:res.lines,step:res.step,totalH:res.totalH,text:res.text}
}
function label(str,x,y,color,stroke=0){
 const effS=stroke===-1?0:(rv.strokeOn===false?0:(rv.strokeOn===true?(rv.sw!=null?rv.sw:(stroke>0?stroke:6)):stroke))
 const effSc=rv.sc||'#210b12'
 const s=String(str??'')
 if(s.includes('\n')){
  const lines=s.split(/\r?\n/),fs=parseFloat((ctx.font.match(/(\d+(?:\.\d+)?)px/)||[])[1]||90),isKm=km||/[\u1780-\u17FF]/.test(s),step=fs*(isKm?1.48:1.18)*(rv.lh||1),y0=y-((lines.length-1)/2)*step
  for(let li=0;li<lines.length;li++){
   if(effS>0){ctx.lineWidth=effS;ctx.strokeStyle=effSc;ctx.strokeText(lines[li],x,y0+li*step)}
   ctx.fillStyle=color;ctx.fillText(lines[li],x,y0+li*step)
  }
  return
 }
 ctx.fillStyle=color
 if(effS>0){ctx.lineWidth=effS;ctx.strokeStyle=effSc;ctx.strokeText(s,x,y)}
 ctx.fillText(s,x,y)
}
function cueAt(t){
 let k=-1;for(let i=0;i<rows.length;i++)if(t>=rows[i].start-.34)k=i;return k
}
function ribbon(t){
 for(let i=0;i<rows.length;i++){
  let c=rows[i],age=t-c.start+.4
  let hasNext=i+1<rows.length,rawNext=hasNext?rows[i+1].start:(rt?c.end+.24:8.13)
  let isGap=rt&&(!hasNext||(rawNext-c.end)>.40)
  let exit=(isGap?(c.end+.24):rawNext)-t-(isGap?0:.07);
  if(age<=0||exit<=0)continue
  let open=out(age/.48)*ease(exit/(isGap?.24:.39)),v=out(age/.47),dir=i%2?1:-1
  wrap(540,1037+(1-v)*64-(1-ease(exit/.34))*81,ease(age/.12)*ease(exit/(isGap?.22:.27)),()=>{
   let m=setup(c.text,779,km?108:111),{w,h,base}=m,a=(w+108)/2,baseB=(km?128:107)*(.6+.4*(rv.lh||1)),b=m.lines.length>1?Math.max(baseB,(m.totalH||m.h)/2+28):baseB
   ctx.rotate(dir*(.025+.065*(1-v))+.007*sin(t*PI))
   if(rv.boxOn!==false)for(let s of [-1,1])wrap(0,0,ease(age/.3),()=>{
    rBoxOp(()=>{
     ctx.scale(s,1);let stretch=out((age-.08)/.46)
     let x=a*open-28,j=x+126*stretch
     ctx.beginPath();ctx.moveTo(x,-b+52);ctx.lineTo(j,-b+33);ctx.lineTo(j-43*stretch,28);ctx.lineTo(j,b+33);ctx.lineTo(x,b+39);ctx.closePath()
     fill(rFill(grad(x,0,j,0,'#440014','#b50623','#670016')));pen('#f8c367',3)
     ctx.beginPath();ctx.moveTo(x,b+39);ctx.lineTo(x+27,b-5);ctx.lineTo(x-10,b-7);fill('#3d000e')
    })
   })
   if(rv.boxOn!==false)wrap(0,0,1,()=>{
    rBoxOp(()=>{
     ctx.scale(Math.max(.001,open),1)
     ctx.beginPath();ctx.roundRect(-a,-b,a*2,b*2,rRad(20))
     shadow(26,17);fill(rFill(grad(0,-b,0,b,'#e42231','#a50520','#830216','#b30a1f','#640015')));shadow();pen('#ffcf82',4)
     ctx.clip()
     fill(grad(-a,0,a,0,'#49001599','#ff1f210e','#fe737525','#ffffff00','#43001277'))
     for(let s of [-1,1])line([[-a+18,(b-14)*s],[a-18,(b-14)*s]],'#ffcf7c',2)
     let shift=(age*1.25-.6)*2*a
     ctx.fillStyle=grad(shift-150,0,shift+140,0,'#ffecbe00','#ffcf872e','#ffeab700');ctx.fillRect(-a,-b,2*a,2*b)
    })
   })
   ctx.beginPath();ctx.rect(-a*open,-b-40,2*a*open,2*b+80);ctx.clip()
   shadow(7,6);label(m.text,0,base+23*(1-out((age-.07)/.4)),rTc('#fff6dc'),0)
   shadow()
   const mapped=adventMapWordsToLines(txt=>ctx.measureText(txt).width,c.words,m.lines,m.step)
   for(let z of mapped.words){
    let q=t-z.start
    if(q<-.12)break
    let lineText=m.lines[z.li],lineH=m.lines.length===1?b*2+80:Math.max(m.h*1.8,m.step+24)
    wrap(z.xLeft,z.yOff,ease((q+.12)/.18),()=>{ctx.beginPath();ctx.rect(-4,-lineH/2,z.w*ease((q+.12)/(km?.75:.29))+8,lineH);ctx.clip();label(lineText,-z.xLeft,base,rHc(grad(0,-h/2,0,h/2,'#fffee9','#ffe69a','#ffce62')),-1)})
   }
  })
 }
}
function couplet(t){
 const stepI=2,limitI=rt?rows.length:4
 for(let i=0;i<limitI;i+=stepI){
 let rawCs=rows.slice(i,i+2)
 if(!rawCs.length)continue
 let internalGap=rt&&rawCs[1]&&(rawCs[1].start-rawCs[0].end>.40)
 let splitIdx=internalGap?(t<rawCs[1].start-.32?0:1):-1
 let cs=internalGap?[rawCs[splitIdx]]:rawCs
 let firstC=cs[0],lastC=cs[cs.length-1]
 let age=t-firstC.start+.38
 let hasNext=internalGap?(splitIdx===0?false:(i+2<rows.length)):(i+2<rows.length)
 let rawExit=internalGap?(splitIdx===0?(firstC.end+.24):(i+2<rows.length?rows[i+2].start:lastC.end+.24)):(i+2<rows.length?rows[i+2].start:(rt?lastC.end+.24:8))
 let isGap=rt&&(!hasNext||(rawExit-lastC.end)>.40)
 let exit=(isGap?(lastC.end+.24):rawExit)-t-(isGap?0:.04)
 if(age<0||exit<0)continue
 wrap(540,1042-86*(1-ease(exit/(isGap?.24:.4))),ease(exit/(isGap?.22:.36)),()=>{
  const ms=cs.map((c,j)=>setup(c.text,877,((cs.length===1&&((i+(splitIdx>0?1:0))%2===1))||j?140:104)-(km?12:0),{maxLines:2}))
  const h0=ms[0].totalH||ms[0].h,h1=ms[1]?(ms[1].totalH||ms[1].h):0
  const multi=ms[0].lines.length>1||(ms[1]&&ms[1].lines.length>1)
  const baseGap=166*(rv.lh||1),extra=multi?Math.max(0,(h0+h1)*.56+34-baseGap):0
  const zs=cs.length===1?[0]:[-76*(rv.lh||1)-extra*.45,90*(rv.lh||1)+extra*.55]
  cs.forEach((c,j)=>{
   let isAcc=cs.length===1?((i+(splitIdx>0?1:0))%2===1):Boolean(j)
   let start=t-c.start+.29,pr=out(start/.5),m=ms[j],z=zs[j]
   wrap(0,z+(1-pr)*57,ease(start/.3),()=>{
    rOptBox(0,0,m.w,m.totalH||m.h)
    if(km){
     const ch=Math.max(260,(m.totalH||m.h)+80)
     ctx.beginPath();ctx.rect(-m.w/2-20,-ch/2,(m.w+40)*pr,ch);ctx.clip()
    }
    const mapped=adventMapWordsToLines(txt=>ctx.measureText(txt).width,c.words,m.lines,m.step).words
    for(let w of mapped){
     let wordage=t-w.start+.27,d=out(wordage/.42)
     wrap(w.xCenter,w.yOff+33*(1-d),ease(wordage/.28),()=>{
      let k=1+.048*sin(d*PI);ctx.scale(k,k)
      let gold=grad(0,-m.h*.54,0,m.h*.48,'#ffffe4','#ffe690','#ffba44')
      shadow(16,8,'#0a000ae8');label(w.displayWord,0,m.base,isAcc?rAct(gold):rTc('#fff9e8'),11);shadow()
     })
    }
   })
  })
  if(cs[1]){
   let q=out((t-cs[1].start+.12)/1.05),d=ms[1].w*.54,yShift=extra*.55+(ms[1].lines.length>1?Math.max(0,(h1-ms[1].h)*.5):0);
   let x=v=>d*(2*v-1),y=v=>(222-27*sin(PI*v)-16*v)*(.5+.5*(rv.lh||1))+yShift
   if(q>0){
    for(let ki=1;ki<=80*q;ki++)line([[x((ki-1)/80),y((ki-1)/80)],[x(ki/80),y(ki/80)]],'#ffd869',1+7*sin(PI*ki/80))
    spark(x(q),y(q),23,.95-q**12*.86,q*2)
   }
  }
 })
 }
}
function snow(w,b){
 ctx.beginPath();ctx.moveTo(-w+13,-b+17)
 for(let i=-w+12;i<=w-12;i+=3)ctx.lineTo(i,-b+2+sin(i*.087)*1.8+sin(i*.021)*3.5)
 for(let i=w-11;i>=-w+12;i-=3)ctx.lineTo(i,-b+14+sin(i*.046)*3.6+sin(i*.111)*1.8+13*pow(Math.max(0,sin(i*.039)),17))
 fill(grad(0,-b,0,-b+31,'#fff','#fff','#bcd4e7'))
}
function rolling(t,ice){
 if(!rows.length)return
 let p=0
 if(rt){
  for(let i=1;i<rows.length;i++)p+=ease((t-rows[i].start+.55)/.63)
 }else{
  for(let i=1;i<4;i++)p+=ease((t-rows[i].start+.55)/.63)
  p+=ease((t-7.42)/.58)
  if(t<.49)p-=1-ease((t+.58)/1.07)
 }
 let fade=rt?ease((t-(rows[0].start-.35))/.35)*ease(((rows[rows.length-1].end+.45)-t)/.45):(ease((8-t)/.52)*ease(t/.35))
 if(fade<.001)return
 let step=(km?222:190)*(rv.lh||1),activeHalf=0
 const lo=rt?Math.max(0,Math.floor(p)-3):0,hi=rt?Math.min(rows.length-1,Math.ceil(p)+3):3
 for(let i=lo;i<=hi;i++){
  let c=rows[i],d=i-p,f=ease(1-abs(d)),s=.84+.16*f,a=(.56+.44*f)*ease((1.83-abs(d))/.99)
  if(a<.001)continue
  wrap(540,1062+d*step,fade*a,()=>{
   ctx.scale(s,s)
   let m=setup(c.text,821,km?99:100,{maxH:step*.9}),{w,h,base}=m,a=w/2+57,baseB=(km?103:87)*(.6+.4*(rv.lh||1)),b=m.lines.length>1?Math.max(baseB,(m.totalH||h)/2+24):baseB;
   if(abs(d)<.6)activeHalf=Math.max(activeHalf,b+12)
   if(ice){
    if(rv.boxOn!==false)rBoxOp(()=>{
     ctx.beginPath();ctx.roundRect(-a,-b,2*a,2*b,rRad(29));shadow(25,14)
     fill(rFill(grad(0,-b,0,b,'#f94237','#c51023','#8f0611','#610413','#ce211c')));shadow();pen('#ffcc8c',3.5)
     ctx.beginPath();ctx.roundRect(-a+9,-b+8,2*a-18,2*b-17,Math.max(1,rRad(29)-6));pen('#ffcca782',2)
     snow(a,b)
    })
    shadow(7,5);label(m.text,0,base+5,f>.5&&rv.hc?rv.hc:rTc('#fffcee'),6);shadow()
   }else{
    rOptBox(0,0,w,m.totalH||h)
    shadow(17,7,'#000b');label(m.text,0,base,rTc('#fffbf2'),12);shadow()
    wrap(0,0,f,()=>{
     let lit=km?ease((t-c.start+.12)/.7):sat((t-c.start+.09)/Math.max(.05,c.end-c.start))
     ctx.beginPath();ctx.rect(-a,-b,2*a*lit,b*2);ctx.clip()
     label(m.text,0,base,rAct(grad(0,-h/2,0,h/2,'#fff7c9','#ffdc65','#ffb733')),-1)
    })
   }
  })
 }
 if(!ice)for(let s of [-1,1])wrap(540,1062+s*Math.max((km?120:96)*(rv.lh||1),activeHalf),fade,()=>{
   let g=grad(-414,0,414,0,'#fcbe4900','#ffce7b','#fff1c4','#ffce7b','#fcbe4900')
   line([[-414,0],[414,0]],g,2.4);spark(365*sin(PI*t/2+s),0,14,.9,t*1.1)
 })
}
function draw(canvas,t,which=0,locale='vi',type=0,transparent=false,adj=currentAdj,realCues=null){
 rt=Boolean(realCues&&realCues.length)
 if(!rt)t=(t+8)%8
 style=which;lang=locale;km=lang==='km';font=currentFont;rows=rt?realCues:(custom||lyrics[lang]);ctx=canvas.getContext('2d');rv=adj||{}
 ctx.save();ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);ctx.textAlign='center';ctx.lineJoin='round';ctx.lineCap='round';ctx.clearRect(0,0,W,H)
 try{
  if(!transparent){
   ctx.drawImage(bg,0,0,W,H);ctx.fillStyle=grad(0,0,0,H,'#04112526','#0c0b2742','#0c060fbe','#0d070c78','#1e080841');ctx.fillRect(0,0,W,H)
  }
  fest(Math.max(0,t))
  if(style===0)ribbon(t);else if(style===1)couplet(t);else rolling(t,style===2);
 }finally{
  if('letterSpacing' in ctx)ctx.letterSpacing='0px'
  ctx.restore()
 }
}

return {prepare,draw}})()
const Ten=(()=>{
const PI=Math.PI,T=PI*2,{sin,cos,pow,abs,min,max,floor,ceil}=Math
const E=x=>min(1,max(x,0)),smooth=x=>(x=E(x),x*x*(3-2*x)),out=x=>1-(1-E(x))**4
const rand=n=>{let x=sin(n*324.129+53)*352.49;return x-floor(x)}
const gold='#ffdc85',cream='#fff5de',navy='#122241',ink='#321721'
const TS=540/1080
let c,t,q,k,u,L,a,A,I,phase,prev,back,rt=false,tv={lh:1,ls:0,wrapScale:1,bold:true,italic:false,tc:null,hc:null,sc:null,sw:null,strokeOn:null,bc:null,bo:null,br:null,boxOn:null}
const tTc=d=>tv.tc||d,tHc=d=>tv.hc||d,tAct=d=>tv.hc||tv.tc||d,tRad=d=>tv.br!=null?tv.br*TS:d,tFill=d=>tv.bc||d
const tBoxOp=fn=>{if(tv.boxOn===false)return;if(tv.bo!=null)fade(tv.bo/100,fn);else fn()}
function tOptBox(x,y,text,sz,f,limit=444,padX=16,padY=9,opts={}){
 if(tv.boxOn!==true)return
 const s=String(text??'').trim()
 if(!s)return
 const m=tFit(s,sz,f,limit,opts),bh=(m.totalH||m.h)*1.24+padY*2*(.6+.4*(tv.lh||1)),bw=m.w+padX*2
 box(x-bw/2,y-bh/2,bw,bh,hexRgba(tv.bc||'#181818',(tv.bo!=null?tv.bo:85)/100),tRad(14*TS))
}
function at(x,y,z,rot,fn,al=1){c.save();c.translate(x,y);c.scale(z,z);c.rotate(rot);c.globalAlpha*=E(al);fn();c.restore()}
function fade(f,fn){at(0,0,1,0,fn,f)}
function grad(x,y,b,d,...cols){let g=c.createLinearGradient(x,y,b,d);cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));return g}
const vert=(y,h,...cl)=>grad(0,y,0,y+h,...cl)
function box(x,y,w,h,col,r=0){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=col;c.fill()}
function dot(x,y,r,f,h=r){c.beginPath();c.ellipse(x,y,r,h,0,0,T);c.fillStyle=f;c.fill()}
function glow(x,y,r,f){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,f);g.addColorStop(1,f.slice(0,7)+'00');dot(x,y,r,g)}
function path(d,f,s,w=1){let g=new Path2D(d);if(f){c.fillStyle=f;c.fill(g)}if(s){c.lineWidth=w;c.strokeStyle=s;c.stroke(g)}}
function arc(x,y,r,s,w=1,b=0,e=T){c.beginPath();c.arc(x,y,r,b,e);c.lineWidth=w;c.strokeStyle=s;c.stroke()}
function line(x,y,b,d,s,w=1){c.beginPath();c.moveTo(x,y);c.lineTo(b,d);c.strokeStyle=s;c.lineWidth=w;c.stroke()}
function tSetFont(sz,f,s=''){
 const isKm=language==='km'||/[\u1780-\u17FF]/.test(String(s||''))
 const effLs=isKm?0:(tv.ls||0)*TS
 if('letterSpacing' in c)c.letterSpacing=effLs?effLs+'px':'0px'
 let fam=currentFont
 if(!tv.hasCustomFont&&f&&f!=='serif'){
  const map=TEN_FONT_MAP[language==='km'?'km':'vi']||TEN_FONT_MAP.vi
  if(map[f])fam=map[f]
 }
 const singleWeight=!tv.hasCustomFont&&(fam==='Anton'||fam==='Lobster'||fam==='Moul'||fam==='Koulen'||fam==='Taprom'||fam==='Angkor')
 const wt=(tv.italic?'italic ':'')+(tv.bold===false||singleWeight?'400 ':'700 ')
 c.font=wt+sz+'px "'+fam+'"'+(f==='serif'?', serif':', sans-serif')
}
function measure(v,sz,f){
 const s=String(v??'')
 tSetFont(sz,f,s)
 if(s.includes('\n')){let mw=0;for(const ln of s.split(/\r?\n/))mw=max(mw,c.measureText(ln).width);return mw}
 return c.measureText(s).width
}
function tFit(v,sz,f,limit=444,opts={}){
 const s=String(v??''),isKm=language==='km'||/[\u1780-\u17FF]/.test(s)
 const safeScale=max(1,tv.scale||1),dxPad=min(72,abs(tv.dx||0)*5.4),rotPad=opts.rotMargin||0
 const effLim=opts.ignoreSafeClamp?limit:min(limit*(tv.wrapScale||1),max(180,(468-2*dxPad-rotPad)/safeScale))
 const meas=(txt,h)=>{tSetFont(h,f,txt);return c.measureText(txt).width}
 const res=adventWrapText(meas,s,effLim,sz,{
  isKm,maxLines:opts.maxLines||3,maxH:opts.maxH||0,
  singleLine:!!opts.singleLine,singleTolerance:opts.singleTolerance||1.22,
  lineRatio:isKm?1.48:1.18,lhScale:tv.lh||1
 })
 tSetFont(res.h,f,s)
 return {...res,w:res.mw}
}
function label(v,x,y,sz,f,col,limit=444,shadow=true,stroke=0,sc=navy,opts={}){
 const effS=stroke===-1?0:(tv.strokeOn===false?0:(tv.strokeOn===true?(tv.sw!=null?tv.sw*TS:(stroke>0?stroke:5*TS)):stroke))
 const effSc=tv.sc||sc
 const s=String(v??'')
 c.save();const res=tFit(s,sz,f,limit,opts);sz=res.h;c.textAlign='center';c.textBaseline='alphabetic'
 if(shadow){c.shadowColor='#080714bc';c.shadowBlur=6;c.shadowOffsetY=3}
 if(res.lines.length>1){
  const lines=res.lines,step=res.step,y0=y-((lines.length-1)/2)*step
  for(let li=0;li<lines.length;li++){
   const m=c.measureText(lines[li]),base=y0+li*step+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2
   if(effS>0){c.strokeStyle=effSc;c.lineWidth=effS;c.strokeText(lines[li],x,base)}
   c.fillStyle=col;if(effS>0)c.shadowColor='transparent';c.fillText(lines[li],x,base)
  }
  c.restore();return
 }
 let m=c.measureText(res.lines[0]),base=y+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2
 if(effS>0){c.strokeStyle=effSc;c.lineWidth=effS;c.strokeText(res.lines[0],x,base);c.shadowColor='transparent'}
 c.fillStyle=col;c.fillText(res.lines[0],x,base);c.restore()
}
function star(x,y,r,col=cream,num=4,spin=0){at(x,y,r,spin,()=>{c.fillStyle=col;c.beginPath();for(let i=0;i<num*2;i++){let b=i*PI/num;c.lineTo(sin(b)*(i%2?.24:1),cos(b)*(i%2?.24:1))}c.closePath();c.fill()})}
function glint(x,y,r){glow(x,y,r*2,'#ffba478a');star(x,y,r,gold,4,.1);star(x,y,r*.65,'#ffffff')}
function cross(x,y,z,col=gold){at(x,y,z,0,()=>path('M-4 -32H4V-16H21V-8H4V35H-4V-8H-21V-16H-4Z',col))}
function sky(...v){box(0,0,540,960,vert(0,960,...v))}
function flecks(N,color,wind=0,ymax=960){for(let i=0;i<N;i++){let x=rand(i)*540+wind*sin(phase+7*i),y=(rand(i+26)*ymax-q*ymax+2*ymax)%ymax;fade((.62+.35*sin(phase*2+i))*min(1,y/60,(ymax-y)/60),()=>dot(x,y,.6+rand(i+87)*1.65,color))}}
function heavens(n=110){for(let i=0;i<n;i++){let x=rand(i)*540,y=rand(i+50)*610,m=.55+.4*sin(phase*2+i);fade(m,()=>i%11?dot(x,y,rand(i+132)*1.6+.4,cream):star(x,y,3+4*m))}}
function rays(x,y,count,r,h,col,spin=0){at(x,y,1,spin,()=>{for(let i=0;i<count;i++)at(0,0,1,T*i/count,()=>line(0,-r,0,-r-h*(i%3?.62:1),col,i%3?1:2))})}
function hills(y,v,f,seed){c.fillStyle=f;c.beginPath();c.moveTo(0,970);for(let x=-5;x<=555;x+=10)c.lineTo(x,y+v*(sin(x/93+seed)+.31*sin(x/36+seed)+.12*sin(x/14)));c.lineTo(550,970);c.fill()}
function town(){
 for(let j=0;j<3;j++){
 let color=['#354579','#202d58','#0a1633'][j];hills(680+j*78,28,color,j)
 for(let i=0;i<14;i++){let x=i*44-26,y=658+j*87+sin(x/99+j)*22-rand(i+27*j)*42,w=32+rand(i+77)*27
 box(x,y,w,90,color);if(i%3===0)dot(x+w/2,y,w/2,color);else path('M'+x+' '+y+'l'+w/2+' -13l'+w/2+' 13Z',color)
 box(x+5,y+10,6,12,gold,2);box(x+18,y+10,6,12,i%2?'#ed8743':gold,2);glow(x+8,y+16,25,'#ff962850')
 }}
 at(275,727,1,0,()=>{path('M-112 62V-28L-7 -100L106 -28V62Z',vert(-80,130,'#ffbf46','#ffefd4'));glow(0,-6,131,'#ffc845be')
 path('M-149 -12L-7 -113L141 -17L132 -6L101 -22V65H87V-32L-7 -94L-93 -31V68H-109V-22L-141 -1Z','#0d1633')
 path('M-83 68Q-58 -2 -49 -12Q-34 -21 -31 -9L-18 24L-4 26L-18 37L-6 65ZM34 65Q28 28 43 -13L38 -25L61 -29L66 -11L79 65Z M-21 21Q2 30 27 20L17 39H-11Z','#131838')
 dot(-38,-14,10,navy);dot(48,-21,13,navy);arc(3,15,13,cream,2);dot(3,17,6,cream);line(-8,39,16,60,navy,5);line(16,39,-8,60,navy,5);glow(3,14,43,'#fff79688')})
 hills(795,19,'#09142c',3);hills(862,17,'#050c22',1)
}
function trail(x,y,z){
 for(let i=0;i<3;i++){c.beginPath();c.moveTo(x-190,y-65-i*11);c.bezierCurveTo(x-104,y-5-i*9,x-70,y+14+i*5,x,y);c.lineWidth=i===1?2:1;c.strokeStyle=grad(x-180,y,x,y,'#ffd68300','#ffd683a0',cream);c.stroke()}
 glow(x,y,68,'#ffbc4085');at(x,y,z,0,()=>{star(0,0,26,gold,4,PI/4);c.scale(1,1.6);star(0,0,34,cream);star(0,0,15,'#ffffff')})
}
function words(s,y,f,sz,co,hot,mode){
 let res=tFit(s.text,sz,f,426,{maxLines:3}),mapped=adventMapWordsToLines(txt=>measure(txt,res.h,f),s.words,res.lines,res.step).words
 let idx=max(0,mapped.filter(w=>w.start<=t+.045).length-1),v=mapped[idx]||mapped[0]||{start:0,end:1,xCenter:0,yOff:0},move=smooth((t-v.start+.08)/.17),prevW=mapped[max(0,idx-1)]||v
 let xx=270+prevW.xCenter+(v.xCenter-prevW.xCenter)*move,yy=y+prevW.yOff+(v.yOff-prevW.yOff)*move
 mapped.forEach((w,j)=>{let active=j===idx,bump=active?sin(PI*E((t-w.start+.04)/.26)):0
 at(270+w.xCenter,y+w.yOff-bump*5,1+.045*bump,0,()=>label(w.displayWord,0,0,res.h,f,active?hot:co,500,true,mode===2?5:0,'#071811',{singleLine:true,ignoreSafeClamp:true}))})
 return [xx,yy]
}
function stable(){
 if(back){sky('#040d31','#213f83','#ef936e','#150d34');glow(366,206,228,'#4578de6a');heavens();town()}
 let x=270+136*sin(phase-1.5);trail(x,213+cos(phase)*43,1+.14*sin(phase*4))
 let j=k-k%2;let s=A[j],b=A[j+1]||A[j]
 let maxH0=185,maxH1=210
 let m0=tFit(s.text,63,'Lora',424,{maxLines:3,maxH:maxH0}),m1=b!==s?tFit(b.text,89,'Dance',437,{maxLines:3,maxH:maxH1,rotMargin:12}):m0
 let gap=max(90*(tv.lh||1),(m0.lines.length>1||(b!==s&&m1.lines.length>1))?(m0.totalH+m1.totalH)*.56+22:0)
 const topNeed=m0.totalH*.5,botNeed=b!==s?m1.totalH*.5+65:0
 if(topNeed+gap+botNeed>850){
  const sf=850/max(1,topNeed+gap+botNeed)
  maxH0=max(76,m0.totalH*sf);maxH1=max(84,m1.totalH*sf)
  m0=tFit(s.text,63,'Lora',424,{maxLines:3,maxH:maxH0})
  m1=b!==s?tFit(b.text,89,'Dance',437,{maxLines:3,maxH:maxH1,rotMargin:12}):m0
  gap=max(90*(tv.lh||1),(m0.lines.length>1||(b!==s&&m1.lines.length>1))?(m0.totalH+m1.totalH)*.56+22:0)
 }
 let syBase=412-(gap-90*(tv.lh||1))*.35
 if(syBase-m0.totalH*.5<50)syBase=50+m0.totalH*.5
 if(syBase+gap+(b!==s?m1.totalH*.5+65:0)>900)syBase=max(50+m0.totalH*.5,900-gap-(b!==s?m1.totalH*.5+65:0))
 let sy1=syBase+(1-out((t-s.start+.16)/.42))*24
 at(270,sy1,1,0,()=>{tOptBox(0,0,s.text,63,'Lora',424,16,9,{maxLines:3,maxH:maxH0});label(s.text,0,0,63,'Lora',tTc(cream),424,true,0,navy,{maxLines:3,maxH:maxH0})},k===j?1:.84)
 let m=out((t-b.start+.18)/.42)
 if(m&&b!==s){const uy=m1.lines.length>1?max(0,(m1.totalH-m1.h)*.5)+10:0;at(270,syBase+gap+24*(1-m),.88+.12*m,-.045,()=>{tOptBox(0,0,b.text,89,'Dance',437,16,9,{maxLines:3,maxH:maxH1,rotMargin:12});label(b.text,0,0,89,'Dance',tAct(gold),437,true,0,navy,{maxLines:3,maxH:maxH1,rotMargin:12});path('M-140 '+(50+uy)+'Q-42 '+(29+uy)+' 142 '+(39+uy)+'Q-61 '+(35+uy)+' -140 '+(53+uy)+'Z',gold);let s=E((t-b.start)/(b.end-b.start));glint(282*s-140,50+uy-11*sin(s*2.1),11);for(let j=1;j<8;j++)star(282*s-140-j*6,49+uy-11*sin(s*2.1)+5*sin(j+t*3),3-j*.35,gold)},m)}
}
function candle(x,y,z,i){
 at(x,y,z,0,()=>{let r=sin(phase*4+i);glow(0,-34,120+r*11,'#fe8d2d99');box(-27,0,54,330,grad(-27,0,27,0,'#8e4325','#ffc572','#ffe3a5','#ce7a36','#773124'),7);dot(0,4,27,'#fff1bf',7);path('M-27 3 Q-24 53 -20 33 T-13 57 Q-10 72 -8 10Z','#ffdda0');line(0,2,0,-14,ink,3)
 at(0,-9,1+.07*r,r*.09,()=>{path('M0 0Q-22 -9 1 -56Q24 -6 0 0',vert(-56,56,'#ff8c2b',cream,'#ffef74'));dot(0,-15,6,'#fffde2',13)});glow(0,-22,37,'#ffee97a0')})
}
function vigil(){
 if(back){sky('#100e17','#321623','#10080e');glow(270,195,273,'#c756245c');for(let j=0;j<5;j++)at(270,112,1+j*.16,0,()=>path('M-141 311V137Q-138 44 0 0Q135 44 141 137V311',null,'#ffcd8222',2))
 ;[0,4,2,1,3].forEach(j=>candle(48+j*111,[694,803,749,719,838][j],[.94,1.27,1.5,1.12,1.36][j],j));flecks(47,'#ffc870a0',16)}
 rays(270,242,57,62,31,'#ffbd6680',phase*.11*0+sin(phase)*.12);cross(270,248,1.48,gold);glow(270,224,72,'#ffbb5877')
 let p=k-1+smooth((t-a.start+.14)/.34);if(!k)p=0
 const ms=A.map(s=>tFit(s.text,49,'Han',421,{maxLines:2,maxH:116})),maxH=max(...ms.map(m=>m.totalH||m.h)),stepY=max(101*(tv.lh||1),min(145,maxH+22))
 A.forEach((s,i)=>{let d=i-p,al=E(1.56-abs(d))*.6+.4*E(1-abs(d));if(al>0)at(270,473+stepY*d,1-.16*abs(d),0,()=>{tOptBox(0,0,s.text,49,'Han',421,16,9,{maxLines:2,maxH:116});label(s.text,0,0,49,'Han',abs(d)<.53?tAct(gold):tTc(cream),421,true,0,navy,{maxLines:2,maxH:116})},al)})
 let lineY=ms[k]?.lines.length>1?473+max(45,(ms[k].totalH||ms[k].h)*.5+16):518
 let w=170*E((t-a.start+.08)/(a.end-a.start));line(270-w,lineY,270+w,lineY,'#ffd480',1.6);glint(270+w,lineY,6)
}
let blessing,prayer;async function prepare(){[blessing,prayer]=await Promise.all(["mary-blessing.png","mary-prayer.png"].map(image))}
function mary(portrait,x,y,h){
 const w=portrait.width*h/portrait.height
 c.save()
 c.imageSmoothingEnabled=true
 c.imageSmoothingQuality='high'
 c.drawImage(portrait,x-w*.5,y-h/2,w,h)
 c.restore()
}
function rosary(){
 if(back){sky('#123764','#3279ab','#152c51','#091427');glow(264,237,270,'#a6e3ffaa');for(let j=0;j<42;j++)dot(rand(j)*540,966-rand(j+24)*212,42+rand(j+3)*65,'#ebf5ff11')}
 mary(blessing,270,229,342)
 let f=E((t-a.start+.12)/.38)
 const rm=tFit(a.text,83,'Dance',436,{maxH:230,rotMargin:16}),ch=max(228,(rm.totalH||rm.h)+64),cw=max(515,rm.w+72),uy=rm.lines.length>1?max(0,(rm.totalH-rm.h)*.5)+14:0
 at(270,487,1,-.07,()=>{tOptBox(0,0,a.text,83,'Dance',436,16,9,{maxH:230,rotMargin:16});c.save();c.beginPath();c.rect(-cw/2,-ch/2,cw*out(f),ch);c.clip();label(a.text,0,0,83,'Dance',tTc(cream),436,true,0,navy,{maxH:230,rotMargin:16});if(tv.hc){c.beginPath();c.rect(-cw/2,-ch/2,cw*u,ch);c.clip();label(a.text,0,0,83,'Dance',tv.hc,436,true,-1,navy,{maxH:230,rotMargin:16})}c.restore();path('M-175 '+(67+uy)+'Q-104 '+(35+uy)+' 182 '+(48+uy)+'Q-51 '+(41+uy)+' -175 '+(67+uy),gold);at(349*u-175,64+uy-16*sin(u*2),.68,1.18,()=>{path('M0 0Q-7 -35 4 -56Q24 -98 8 -119Q-27 -88 -13 -61L-5 -55L-13 -57Q-11 -33 -4 -28Z',vert(-119,119,cream,gold,'#cf8226'));path('M0 0Q-8 -71 9 -106',null,'#b77123',1.4);glint(0,0,10)},.93)})
 for(let i=0;i<=32;i++){let x=20+i*15.6,y=626+sin(PI*i/32)*87;let on=i<=32*((k%4)+u)/4;if(i)line(x-15.6,626+sin(PI*(i-1)/32)*87,x,y,gold,1.1)
 dot(x,y,i%8?6:10,vert(y-7,13,on?'#fff':cream,on?gold:'#97c1d9',on?'#bd7426':'#547b9b'));dot(x-2,y-2.4,1.6,'#fff');if(on&&i>32*((k%4)+u)/4-1)glint(x,y,17)}
 at(270,718,1,.1*sin(phase*2),()=>{line(0,0,0,44,gold,2);dot(0,21,6,gold);cross(0,76,1.08)})
}
function burst(x,y,r,m,color){
 if(m<.18){let l=m/.18;line(x,y+r*(1-l),x,y+r*(1.25-l),grad(x,y+r*(1-l),x,y+r*(1.25-l),cream,'#fff6c500'),2);glint(x,y+r*(1-l),7);return}
 m=(m-.18)/.82
 fade(E(1.3-m*1.35),()=>{glow(x,y,r*.81,'#ff984339')
 for(let j=0;j<48;j++){
 let a=j*T/48,z=r*(.53+.53*rand(j)),d=z*out(m*.81),v=z*out(m*.81-.09),b=r*m*m*.31
 line(x+sin(a)*v,y+cos(a)*v+b*.8,x+sin(a)*d,y+cos(a)*d+b,color,1.6)
 dot(x+sin(a)*d,y+cos(a)*d+b,j%5?1.35:3,cream)
 }})
}
function lotus(x,y,z){
 at(x,y,z,0,()=>{glow(0,0,106,'#ff884499');for(let j=-3;j<=3;j++)at(0,10,1,j*.43,()=>path('M0 0Q-23 -21 0 -61Q22 -21 0 0',vert(-61,61,cream,'#ffaf86','#cc3856'),gold,1));dot(0,3,21,'#ffdb88',8);glint(0,-18,9)})
}
function river(){
 if(back){sky('#090d39','#482362','#b55063','#21123f');heavens(74);box(0,651,540,309,vert(652,308,'#e77b72','#613062','#101138'))
 let y=657;for(let i=0;i<220;i++){let x=rand(i)*565-13,r=rand(i+39),h=y+r*300;line(x+sin(phase*2+i)*13,h,x+33*r,h,abs(x-270)<55?'#ffdb9f80':'#ffa8a747',1+r)}
 hills(632,17,'#281640',2);box(0,652,540,308,vert(652,308,'#a44968','#301b52','#120d38'))
 for(let i=0;i<140;i++){let x=rand(i)*558-9,h=656+rand(i+36)*308;line(x+sin(phase*2+i)*13,h,x+28*rand(i+321),h,abs(x-270)<55?'#ffdb9f90':'#ffa8a747',1+rand(i+8)*2)}
 for(let j=0;j<3;j++)lotus([74,270,459][j]+9*sin(phase+j),[739,810,718][j]+6*cos(phase*2+j),[.68,1.47,.76][j])}
 burst(125,191,112,(q*2+.28)%1,gold);burst(420,205,108,(q*2+.79)%1,'#82fcfe');burst(266,150,120,(q*2+.49)%1,'#faadb2')
 let p=k%2?1:0;let j=k-p,bCue=A[j+1]||A[j]
 const m0=tFit(A[j].text,57,'Moul',422,{maxLines:3,maxH:200}),m1=bCue!==A[j]?tFit(bCue.text,50,'Han',438,{maxLines:3,maxH:200}):null
 const divOff=m0.lines.length>1?max(68,(m0.totalH||m0.h)*.5+26):68
 const extra=(m0.lines.length>1||(m1&&m1.lines.length>1))?max(0,(m0.totalH*.5+(m1?.totalH||0)*.5+(divOff-68)+42)-157*(tv.lh||1)):0
 const y0=max(50+(m0.totalH||m0.h)*.5,375-extra*.35)
 at(270,y0,1,0,()=>{tOptBox(0,0,A[j].text,57,'Moul',422,16,9,{maxLines:3,maxH:200});label(A[j].text,0,0,57,'Moul',tAct(gold),422,true,0,navy,{maxLines:3,maxH:200});for(let d of [-1,1]){line(d*28,divOff,d*166,divOff,gold);star(d*176,divOff,7,gold)}glint(0,divOff,17)})
 if(bCue!==A[j]){let m=out((t-bCue.start+.19)/.44);at(270,min(900-(m1?.totalH||m1?.h||50)*.5,y0+157*(tv.lh||1)+extra),.85+m*.15,0,()=>{tOptBox(0,0,bCue.text,50,'Han',438,16,9,{maxLines:3,maxH:200});label(bCue.text,0,0,50,'Han',tTc(cream),438,true,0,navy,{maxLines:3,maxH:200})},m)}
}
function brush(x,y,w,h,v){at(x,y,1,-.06,()=>{for(let j=0;j<22;j++){let yy=h*(j/22-.5);line(-w/2+rand(j)*20,yy,w/2-rand(j+18)*27,yy+rand(j)*5,v,2+rand(j)*7)}})}
function impact(){
 if(back){sky('#08090e','#262c40');if(photo[0].naturalWidth){let s=1+.045*(1-cos(phase));at(270,480,s,0,()=>c.drawImage(photo[0],-270,-480,540,960))}box(0,0,540,960,'#05082060')}
 let idx=max(0,a.words.filter(w=>w.start<t+.045).length-1),active=a.words[idx]||a.words[0]||{word:a.text||' ',start:a.start,end:a.end},fin=idx===a.words.length-1
 let isSingleWord=a.words.length<=1,useYellow=isSingleWord?(k%2===1):fin,useBrush=isSingleWord||fin||idx===0
 let v=(t-active.start+.048),p=out(v/.14),s=1+sin(PI*E(v/.24))*.085
 at(270,314,1,.05*sin(phase*2),()=>{cross(0,0,1.2,cream);glow(0,-14,55,'#fff5c080')})
 let txt=String(active.word||' ').trimEnd().toUpperCase()
 const safeMax=min(414*(tv.wrapScale||1),max(180,(468-2*min(72,abs(tv.dx||0)*5.4)-16)/max(1,tv.scale||1)))
 let size=min(142,safeMax/(measure(txt,142,'Anton')||1)*142)
 let w=measure(txt,size,'Anton')
 at(270,487+25*(1-p),(.78+.22*p)*s,(1-p)*-.08,()=>{
 if(tv.boxOn!==false&&(useBrush||tv.boxOn===true)){let paint=tv.bc||(useYellow?'#ffda28':'#ea3424');tBoxOp(()=>{at(0,0,1,-.06,()=>box(-w/2-12,-size*.61,w+24,size*1.27,paint,tRad(4)));if(!tv.bc&&useBrush)brush(0,1,w+64,size*1.36,paint)})}
 label(txt,0,0,size,'Anton',useYellow?tAct('#191521'):tTc('#ffffff'),417,!useYellow,useYellow?0:3,'#260d18',{singleLine:true,ignoreSafeClamp:true})
 })
 let showOld=k>0&&(!rt||(a.start-A[k-1].end)<=2.0)
 let old=showOld?A[k-1].text:''
 if(showOld){const om=tFit(old,33,'Be',400,{maxLines:2});let oy=487+max(153*(tv.lh||1),size*.68+(om.totalH||om.h)*.5+18);tOptBox(270,oy,old,33,'Be',400,16,9,{maxLines:2});label(old,270,oy,33,'Be',tTc(cream),400,true,3,'#231414',{maxLines:2})}
 for(let i=0;i<4;i++)box(201+i*36,724,29,5,i<=(k%4)?(tv.hc||'#ffdf38'):'#ffffff60',3)
}
function leaf(x,y,r,d,color){at(x,y,r,d,()=>path('M0 0Q-17 -12 0 -41Q16 -19 0 0',color))}
function pine(x,y,rot,l=1){
 at(x,y,l,rot,()=>{line(0,0,0,180,'#512a21',5)
 for(let i=0;i<25;i++)for(let d of [-1,1]){
 let x=d*(60-i*1.9),y=i*6.3
 line(0,y,x,y+40,'#183f34',4)
 for(let j=0;j<10;j++)line(x*j/10,y+4*j,x*j/10+d*(14+7*rand(i+j)),y+4*j+21,['#1b5546','#276653','#487f5a','#083e37'][(i+j)%4],2.4)}
 })
}
function bell(x,y,z,rot){at(x,y,z,rot,()=>{
 let brass=grad(-64,0,67,0,'#a25617','#fece68','#fff3b4','#d99227','#a04d0a','#ffd470')
 arc(0,0,10,gold,6);dot(0,123,68,'#83400e',14);dot(sin(phase*5)*21,128,15,brass)
 path('M-68 121Q-44 101 -43 63C-43 -9 43 -9 43 63Q44 101 68 121Q0 109 -68 121',brass,'#ffe29a',2)
 path('M-50 94Q0 84 50 94M-61 110Q0 99 61 110',null,'#a0491b',4);star(-12,62,18,cream,6);glint(-21,38,10)
 })}
function bells(){
 if(back){sky('#0a302d','#0a4137','#04211f');glow(270,331,335,'#3c896577');flecks(118,'#f4fbe997',23)
 for(let j=0;j<7;j++){pine(j*93, -52,.52*sin(j+phase)*.12+.5*cos(j),1.2);pine(93*j,999,PI+.59*sin(j),1.1)}
 for(let i=0;i<24;i++){let x=rand(i)*540,y=(i%2===0?58:870)+rand(i+75)*52;dot(x,y,7,'#df2831');dot(x-2,y-2,2,'#ffbbb1')}}
 let m=sin(phase*6)*.13
 bell(254,169,1,.47+m);bell(286,169,1,-.47+m)
 for(let d of [-1,1])at(270,171,d,0,()=>path('M0 0C84 -113 118 47 0 0',vert(-35,75,'#ff7670','#d21629','#7c0219'),gold,1.7))
 dot(270,171,14,'#e33633');glint(277,162,7)
 let p=out((t-a.start+.18)/.36)
 let r=rt?(k%3):(k?1+(k-1)%2:0)
 const bm=tFit(A[k-r].text,43,'Moul',405,{maxLines:2})
 let y=453,bh=max(123*(.6+.4*(tv.lh||1)),bm.lines.length>1?(bm.totalH||bm.h)+30:0)
 at(270,y,1,(1-p)*.11,()=>{
 if(tv.boxOn!==false)tBoxOp(()=>{
  path('M-257 -39L-186 -39V37L-259 59L-237 7ZM257 -39L186 -39V37L259 59L237 7Z',tFill('#8c1325'),gold,1.5)
  box(-227,-bh/2,454,bh,tFill(grad(-224,0,224,0,'#a70d24','#de2d3c','#af1527')),tRad(10));for(let d of [-1,1])line(-219,(bh/2-11)*d,219,(bh/2-11)*d,gold,1.5)
 })
 label(A[k-r].text,0,0,43,'Moul',tTc(cream),405,true,0,navy,{maxLines:2})})
 if(r>0){
  let curY=max(497,453+bh/2+10)
  for(let h=1;h<=r;h++){
   const hm=tFit(A[k-r+h].text,43,'Bat',420,{maxLines:2}),ly=curY+max(93*(tv.lh||1),(hm.totalH||hm.h)+24)*(h===1?1:0)+(h>1?max(93*(tv.lh||1),(hm.totalH||hm.h)+24):0)
   const useY=bm.lines.length>1||hm.lines.length>1?max(497+h*93*(tv.lh||1),453+bh/2+24+(h-1)*max(93*(tv.lh||1),(hm.totalH||hm.h)+26)+(hm.totalH||hm.h)/2):497+h*93*(tv.lh||1)
   at(270,useY,1,0,()=>{tOptBox(0,0,A[k-r+h].text,43,'Bat',420,16,9,{maxLines:2});label(A[k-r+h].text,0,0,43,'Bat',h===r?tAct(gold):tTc(cream),420,true,0,navy,{maxLines:2})},h===r?p:.78)
  }
 }
}
function blossom(x,y,z,angle,col='#f692a1'){at(x,y,z,angle,()=>{for(let i=0;i<5;i++)at(0,0,1,T*i/5,()=>path('M0 0C-31 -18 -8 -40 0 -33C15 -42 25 -13 0 0',vert(-35,35,'#fff2de',col,'#aa1d44')));dot(0,0,6,'#dc2844');for(let j=0;j<9;j++){let x=sin(j*2.4)*12,y=cos(j*2.4)*12;line(0,0,x,y,gold,1);dot(x,y,2,gold)}})}
function calendar(){
 if(back){sky('#710c1a','#da3933','#730719');dot(272,410,214,'#ffbd4724');for(let i=0;i<19;i++){arc(272,410,215+8*i,'#ffbf631e',1)}
 for(let i=0;i<27;i++)at(rand(i+4)*540+sin(phase+i)*25,(rand(i)*960+q*960)%960,1,phase*2+i,()=>dot(0,0,4,'#ffa3a4bc',11))
 path('M-14 387Q71 115 285 50M63 218L70 8M105 150Q231 66 412 120M316 975Q451 717 593 763',null,'#5d151c',10)
 for(let j=0;j<15;j++)blossom([16,51,116,84,85,170,240,211,340,414,414,461,516,363,532][j],[282,252,160,126,34,106,54,103,104,124,842,792,779,902,843][j],.54+rand(j)*.68,j+sin(phase)*.21)}
 let v=k?smooth((t-a.start+.19)/.39):1
 at(270,395,1,-.054,()=>{
 if(tv.boxOn!==false)tBoxOp(()=>{
  box(-151,-147,302,310,'#6f0d20',tRad(14));box(-153,-156,306,307,'#ffcc6c',tRad(14))
  box(-147,-150,294,286,tFill('#fff1d5'),tRad(12));box(-147,-154,294,67,tv.bc||'#af151c',tRad(8))
 })
 for(let x of [-90,-60,60,90]){dot(x,-132,8,'#400812');box(x-5,-172,10,43,gold,5)}
 label((language==='km'?'ឆ្នាំថ្មី  •  2027':'TẾT  •  2027'),0,-114,24,'Be',tTc(cream),264,false,0,navy,{singleLine:true,ignoreSafeClamp:true})
 let nums=['01','02','03','04'];label(nums[k%4],0,21,190,'Anton',tv.hc||'#bd1321',236,false,0,navy,{singleLine:true,ignoreSafeClamp:true})
 if(v<1&&tv.boxOn!==false){c.save();c.translate(0,-87);c.scale(1,1-2*v);box(-148,0,296,223,tFill(vert(0,213,'#ffdbad','#fff5e1')),tRad(8));if(v<.51)label(nums[(k-1+4)%4],0,110,190,'Anton',tv.hc||'#ae1822',236,false,0,navy,{singleLine:true,ignoreSafeClamp:true});c.restore()}
 })
 at(270,656+(1-v)*19,.95+v*.05,-.055,()=>{const cm=tFit(a.text,74,'Lob',423,{maxLines:3,maxH:175,rotMargin:12}),uy=cm.lines.length>1?max(0,(cm.totalH-cm.h)*.5)+12:0;tOptBox(0,0,a.text,74,'Lob',423,16,9,{maxLines:3,maxH:175,rotMargin:12});label(a.text,0,0,74,'Lob',tTc(cream),423,true,3,'#8c0e19',{maxLines:3,maxH:175,rotMargin:12});path('M-134 '+(62+uy)+' Q22 '+(36+uy)+' 144 '+(52+uy)+'Q12 '+(46+uy)+' -134 '+(67+uy)+'Z',gold);glint(-135+275*u,62+uy-12*sin(u*2),10)})
}

function page(){
 if(back){sky('#071c53','#33699a','#051537');heavens();for(let j=0;j<36;j++)at(270,458,1,T*j/36+phase/36,()=>path('M0 -232Q-104 -485 0 -600Q91 -440 0 -232',null,'#f4e3a22b',2))}
 if(tv.boxOn!==false)at(265,466,1,0,()=>{
 tBoxOp(()=>{
  box(-219,-314,438,658,'#0a1f3880',tRad(88));box(-219,-327,438,658,tFill(vert(-327,658,'#fff2d9','#fffefa','#fcebc4')),tRad(88))
  for(let z of [0,7]){c.beginPath();c.roundRect(-208+z,-316+z,416-2*z,636-2*z,Math.max(1,tRad(78)-z));c.strokeStyle=z?'#bf9044':'#254a88';c.lineWidth=z?1:2;c.stroke()}
 })
 })
 mary(prayer,268,164,228)
 for(let d of [-1,1])for(let j=0;j<5;j++)leaf(265+d*(136+j*14),771-j*10,.8,-d*(1.4-j*.45),'#357d75')
 for(let j=0;j<6;j++)blossom([94,63,135,430,467,389][j],[765,720,789,765,720,789][j],[1.12,.74,.65][j%3],j+.13*sin(phase),'#c64d78')
 const pageStart=rt?(k-(k%6)):0
 const realRows=rt?A.slice(pageStart,pageStart+6):A.filter(s=>String(s?.text||'').trim().length>0),useRows=realRows.length?realRows:A
 let realK=useRows.indexOf(a);if(realK<0)realK=max(0,useRows.length-1)
 const avail=395,pMaxH=useRows.length<=3?floor((avail-24*max(0,useRows.length-1))/max(1,useRows.length)):(useRows.length>4?68:84)
 let ms=useRows.map((s,j)=>tFit(s.text,j===0?37:j===5?39:35,j===0?'Moul':'Han',344,{maxLines:3,maxH:pMaxH}))
 const multi=useRows.length!==A.length||ms.some(m=>m.lines.length>1)
 let ys
 if(!multi){
  ys=useRows.map((_,j)=>326+j*76*(tv.lh||1)+(j>0?17*(tv.lh||1):0))
 }else{
  const sumH=ms.reduce((acc,m)=>acc+(m.totalH||m.h),0)
  if(sumH+14*max(0,useRows.length-1)>avail){
   const capH=max(36,(avail-14*max(0,useRows.length-1))/max(1,useRows.length))
   ms=useRows.map((s,j)=>tFit(s.text,j===0?37:j===5?39:35,j===0?'Moul':'Han',344,{maxLines:3,maxH:capH}))
  }
  const sH=ms.reduce((acc,m)=>acc+(m.totalH||m.h),0),gap=useRows.length>1?max(14,min(64,(avail-sH)/(useRows.length-1))):0
  ys=[];let curY=useRows.length<=3?max(312+(ms[0]?.totalH||35)/2,500-(sH+gap*max(0,useRows.length-1))/2+(ms[0]?.totalH||35)/2):(312+(ms[0]?.totalH||ms[0]?.h||35)/2)
  for(let j=0;j<useRows.length;j++){
   ys.push(curY)
   if(j+1<useRows.length)curY+=(ms[j].totalH||ms[j].h)/2+gap+(ms[j+1].totalH||ms[j+1].h)/2
  }
 }
 useRows.forEach((s,j)=>{let y=ys[j],defCol=j===0?'#194788':j===5?'#a62c3d':'#242941';label(s.text,265,y,j===0?37:j===5?39:35,j===0?'Moul':'Han',j===realK?tAct(defCol):tTc(defCol),344,false,0,navy,{maxLines:3,maxH:multi?(ms[j].totalH||ms[j].h)*1.05:0})})
 let p=realK===0?0:realK-1+smooth((t-a.start+.15)/.34),i0=min(ys.length-1,max(0,Math.floor(p))),i1=min(ys.length-1,i0+1),y=ys[i0]+(ys[i1]-ys[i0])*(p-Math.floor(p))
 let w=128*(1-u),sepY=useRows.length>1?(multi?(ys[0]+(ms[0].totalH||ms[0].h)/2+ys[1]-(ms[1].totalH||ms[1].h)/2)/2:375):(ys[0]+(ms[0].totalH||ms[0].h)/2+18)
 path('M104 '+sepY+'Q258 '+(sepY-6)+' 426 '+sepY,null,'#c4913e',1.3);star(265,sepY-1,9,'#cb8531')
 for(let d of [-1,1])star(265+d*184,y,8,'#bf7432')
 const ulOff=multi?max(33*(tv.lh||1),(ms[i0].totalH||ms[i0].h)/2+12):33*(tv.lh||1)
 if(realK)line(137,y+ulOff,393-w*2,y+ulOff,'#d5a052',2)
}
function ornament(x,y,z,ang){
 at(x,0,z,ang,()=>{line(0,0,0,y-41,gold,1.6);box(-10,y-51,20,16,gold,3)
 dot(0,y,41,grad(-39,0,40,0,'#6e0721','#ed3647','#b40d27','#64031a'));arc(0,y,41,gold,1)
 star(0,y,24,gold,8);star(0,y,11,cream);glint(-17,y-23,8)})
}
function song(){
 if(back){sky('#022a35','#005660','#011726');flecks(116,'#c4efff',16)
 for(let i=0;i<22;i++){let x=rand(i)*585-18,y=739+rand(i+56)*194;pine(x,y+169,PI,1.1+rand(i+3)*.59)}
 for(let j=0;j<7;j++)ornament(45+j*77,[305,287,129,269,123,344,217][j],.7+rand(j)*.45,sin(phase*2+j)*.05)
 }
 const sy=x=>615+sin(x/92+phase*2)*30
 for(let j=0;j<5;j++){c.beginPath();for(let x=0;x<550;x+=5)c.lineTo(x,sy(x)+j*10);c.strokeStyle='#ffd88089';c.lineWidth=1.5;c.stroke()}
 for(let n=0;n<12;n++){let x=(n*50-q*600+600)%600-30,y=sy(x)+10*(n%5);at(x,y,1,-.32,()=>{dot(0,0,8,gold,5);line(7,0,15,-29,gold,2)})}
 let y=467;tOptBox(270,y,a.text,58,'Be',426,16,9,{maxLines:3});let [xx,yy]=words(a,y,'Be',58,tTc(cream),tHc('#ffe963'),2)
 glint(xx,sy(xx)-14-abs(sin(u*PI*a.words.length))*39,17)
 label('♪',xx,yy-56-14*abs(sin(PI*u*a.words.length)),38,'serif',gold,55,true,0,navy,{singleLine:true,ignoreSafeClamp:true})
}
function dawn(){
 let x=291+25*sin(phase),y=367+61*cos(phase)
 if(back){sky('#4d7097','#ffa565','#ffeac4','#2c5271');glow(x,y,258,'#fff9bc');dot(x,y,79,'#fff9d8')
 at(x,y,1,phase/19,()=>{for(let i=0;i<19;i++)at(0,0,1,i*T/19,()=>path('M0 0L-43 -534L50 -534Z','#fff8ce18'))})
 ;['#b97566','#885665','#5b455c','#332f48','#181c31'].forEach((col,j)=>hills(486+j*65,45,col,j*1.76))
 for(let j=0;j<8;j++){let b=sin(phase+j)*10;at((q*788+j*79)%788-90,135+rand(j)*164+b,.48+rand(j)*.62,0,()=>path('M-20 '+b+'Q-5 -4 0 4Q7 -5 20 '+b,null,'#614146',2.2))}
 }
 cross(262,395,3.68,back?'#311e2a':gold);glow(288,353,97,'#fff0a19a');glint(283,350,18+sin(phase*4)*6)
 const mCur=tFit(a.text,57,'Koulen',435,{maxLines:3,maxH:185}),mPrev=k?tFit(A[k-1].text,32,'Bat',390,{maxLines:2,maxH:105}):null
 const extraUp=(mPrev&&(mPrev.lines.length>1||mCur.lines.length>1))?max(0,(mPrev.totalH+mCur.totalH)*.56+24-93*(tv.lh||1)):0
 let m=out((t-a.start+.12)/.45),py=max(50+(mPrev?.totalH||32)*.5,656-93*(tv.lh||1)-extraUp)
 if(k){tOptBox(263,py,A[k-1].text,32,'Bat',390,16,9,{maxLines:2,maxH:105});label(A[k-1].text,263,py,32,'Bat',tTc('#fff3d7'),390,true,4,'#4c2434',{maxLines:2,maxH:105})}
 let v=grad(50,0,490,0,cream,gold,cream)
 at(263,656+31*(1-m),.89+.11*m,0,()=>{tOptBox(0,0,a.text,57,'Koulen',435,16,9,{maxLines:3,maxH:185});label(a.text,0,0,57,'Koulen',tAct(v),435,true,5,'#321c2c',{maxLines:3,maxH:185})},m)
 let lineY=mCur.lines.length>1?max(732,656+(mCur.totalH||mCur.h)*.5+24):732
 let span=189*smooth(u*1.5);line(263-span,lineY,263+span,lineY,gold,2);glint(263,lineY,12)
}
let photo=[];
const styles=[stable,vigil,rosary,river,impact,bells,calendar,page,song,dawn]
function render(canvas,i,time,bg=0,adj=currentAdj,realTime=false){
 c=canvas.getContext('2d');I=i;rt=Boolean(realTime);A=tracks[i].segments
 if(rt){
  L=tracks[i].previewSec;t=time;q=t/L;phase=T*q
  k=max(0,A.filter(v=>v.start<=t+.14).length-1);a=A[k];u=a?E((t-a.start)/max(.05,a.end-a.start)):0;tv=adj||{}
 }else{
  L=tracks[i].previewSec;t=(time%L+L)%L;q=t/L;phase=T*q
  k=max(0,A.filter(v=>v.start<=t+.14).length-1);a=A[k];u=a?E((t-a.start)/max(.05,a.end-a.start)):0;tv=adj||{}
 }
 c.save();c.setTransform(canvas.width/540,0,0,canvas.height/960,0,0);c.clearRect(0,0,540,960)
 c.lineJoin=c.lineCap='round';back=bg===0
 try{
  if(bg>0&&bg<4){if(photo[bg-1].naturalWidth)c.drawImage(photo[bg-1],0,0,540,960);box(0,0,540,960,bg===1?vert(60,840,'#03101f49','#03081787','#050817a8','#07091788','#030b1a44'):'#07142991')}
  if(bg===4)box(0,0,540,960,'#17191f')
  if(rt&&bg===5){
   if(!a)return
   const hasPrev=k>0,prevGap=hasPrev?(a.start-A[k-1].end):1
   const inA=(!hasPrev||prevGap>.40)?smooth((t-(a.start-(hasPrev?.20:.22)))/.20):1
   const hasNext=k+1<A.length,nextGap=hasNext?(A[k+1].start-a.end):1
   const outA=(!hasNext||nextGap>.40)?smooth(((a.end+.24)-t)/.22):1
   const envA=inA*outA
   if(envA>.002)fade(envA,styles[i])
  }else{
   let last=L-t
   if(bg!==5){styles[i]();if(last<.38||t<.22)fade(1-smooth(min(last/.38,t/.22)),()=>box(0,0,540,960,'#090d1d'))}
   else fade(smooth(min(last/.38,t/.22)),styles[i])
  }
 }finally{
  if('letterSpacing' in c)c.letterSpacing='0px'
  c.restore()
 }
}
return {render,prepare}





})();

// === NOEL-STUDIO-2 SUB-ENGINE ===
// Standalone text renderer. A style and the chosen font are sufficient.
const NoelType=(()=>{
let c,t,p,cycle,steps,beat,hit,nv={},noWrap=false,customPage=null,customU=null
const {sin,cos,PI,abs,max,min,pow,sqrt,floor,atan2}=Math,T=2*PI
const rnd=i=>{let a=sin(i*127.29+471.11)*9231.176;return a-floor(a)}
function layer(x,y,rot,scale,fn,al=1,sy=scale){c.save();c.translate(x,y);c.rotate(rot);c.scale(scale,sy);c.globalAlpha*=max(0,min(1,al));fn();c.restore()}
function line(points,color,w=2){c.beginPath();for(let a of points)if(a.length===2)c.lineTo(...a);else if(a.length===4)c.quadraticCurveTo(...a);else c.bezierCurveTo(...a);c.strokeStyle=color;c.lineWidth=w;c.stroke()}
function dot(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,max(0,r),0,T);c.fill()}
function halo(x,y,r,col='#ffb541',alpha=.5){
 let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(.26,col+'80');g.addColorStop(1,col+'00');c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=min(1,max(0,alpha));c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore()
}
function star(x,y,r,alpha=1,k=0,co='#fff9da'){
 if(alpha<=.01||r<=.01)return
 layer(x,y,k,1,()=>{halo(0,0,r*1.8,'#ffb328',.7);c.beginPath()
 for(let j=0;j<4;j++){c.moveTo(0,0);c.quadraticCurveTo(1.5,-r*.14,0,-r);c.quadraticCurveTo(-r*.04,-r*.09,-r*.26,-r*.09);c.lineTo(0,0);c.rotate(PI/2)}
 c.fillStyle=co;c.fill();dot(0,0,r*.17,'#fff')},alpha)
}
function flare(x,y,r){halo(x,y,r,'#ffe49c',.84);star(x,y,r*.58,1,p*.5);line([[x-r,y],[x+r,y]],'#fff0b66b',1.4)}
function snow(n,x,y,w,h,seed=2){
 for(let i=0;i<n;i++){let a=i+seed*200,r=rnd(a)*4+1,dx=(rnd(a+2)-.5)*w+sin(p+7*a)*14
 let v=(rnd(a+4)+t*(1+floor(rnd(a+7)*2)))%1
 layer(x+dx,y+v*h,p+6*a,1,()=>{if(i%10)dot(0,0,r,'#fff8e0');else star(0,0,r*2)},sin(v*PI)*.85)}
}
const clamp=x=>max(0,min(1,x)),fract=x=>x-floor(x),ease=x=>clamp(x)**2*(3-2*clamp(x)),out=x=>1-(1-clamp(x))**4
function grad(x,y,X,Y,...cols){let g=c.createLinearGradient(x,y,X,Y);cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));return g}
function plate(w,h,bg,r=10,stroke='',bw=2){
 if(nv.boxOn===false)return
 const effR=nv.br!=null?nv.br:r
 c.save()
 if(nv.bo!=null)c.globalAlpha*=clamp(nv.bo/100)
 c.beginPath();c.roundRect(-w/2,-h/2,w,h,effR);c.fillStyle=nv.bc||bg;c.fill()
 if(stroke){c.lineWidth=bw;c.strokeStyle=stroke;c.stroke()}
 c.restore()
}
function light(x,y,r,k=1,col='#ffb329'){halo(x,y,r,col,k);star(x,y,r*.29,k,p)}
const GOLD='#ffda88',WHITE='#fff8df'
function fontFor(r,s){
 const isKm=r.language==='km'
 if('letterSpacing' in c)c.letterSpacing=(isKm?0:(nv.ls||0))+'px'
 const wt=(nv.italic?'italic ':'')+(nv.bold===false?'400 ':'700 ')
 return wt+s+'px "'+r.font+'",sans-serif'
}
function label(r,txt,w,sz,col,outline=0,paint=1){
 const effW=w*(nv.wrapScale||1)
 c.font=fontFor(r,sz)
 let tw=c.measureText(txt).width
 if(tw>effW&&tw>0)c.font=fontFor(r,sz*effW/tw)
 let a=c.measureText(txt),y=(a.actualBoundingBoxAscent-a.actualBoundingBoxDescent)/2
 if(nv.boxOn===true){
  const bw=a.width+44,bh=sz*1.32+16
  c.save();c.beginPath();c.roundRect(-bw/2,-bh/2,bw,bh,nv.br!=null?nv.br:14);c.fillStyle=hexRgba(nv.bc||'#181818',(nv.bo!=null?nv.bo:85)/100);c.fill();c.restore()
 }
 const effOut=nv.strokeOn===false?0:(nv.strokeOn===true?(nv.sw!=null?nv.sw:max(4,outline||6)):outline)
 if(effOut>0){c.strokeStyle=nv.sc||'#1a101ccc';c.lineWidth=effOut;c.strokeText(txt,0,y)}
 c.fillStyle=col;c.fillText(txt,0,y)
 if(paint<1){
 let x=(paint-.5)*a.width;c.save();c.beginPath();c.rect(-effW,-120,effW+x,240);c.clip()
 c.fillStyle=nv.hc||'#ffdc6a';c.fillText(txt,0,y);c.restore();star(x,42,16)
 }
}
function banner(w,h,m,bg,ink,bright,decor=1){
 if(nv.boxOn===false)return
 const x=w/2,y=h/2
 let fill=grad(0,-y,0,y,bg,ink)
 if([2,4,8].includes(m))for(let s of [-1,1])layer(s*(x-5),8,0,1,()=>{c.scale(s,1);c.fillStyle=ink;c.fill(new Path2D('M-13 -52 L44 -52 L23 1 L48 53 L-16 53Z'));line([[1,-52],[44,-52],[23,1],[48,53],[2,53]],GOLD,2)})
 if(m===9||m===14){
 for(let side of [-1,1])for(let j=0;j<floor(w/24);j++)dot(12+24*j-x,side*(y-1),9,bg)
 }
 plate(w,h,fill,[9,14,6].includes(m)?3:[4,8,13].includes(m)?h*.5:15,GOLD,2.4)
 if(m===0||m===1){
 c.beginPath();c.moveTo(-x+5,-y+11)
 let n=floor(w/37)
 for(let j=0;j<n;j++)c.quadraticCurveTo(-x+5+(w-10)*(j+.5)/n,-y+3+rnd(j)*20,-x+5+(w-10)*(j+1)/n,-y+6+rnd(j)*7)
 c.lineTo(x-10,-y-3);c.lineTo(-x+15,-y-3);c.closePath();c.fillStyle='#fffcf4';c.fill()
 }
 if([2,6,9,12,13,14].includes(m)){
 for(let s of [-1,1]){line([[-x+28,s*(y-9)],[x-28,s*(y-9)]],bright+'99',2);dot(s*(x-16),0,4,bright)}
 }
 if(m===12||m===7)for(let s of [-1,1])for(let k=-2;k<=2;k++)dot((x-23)*s,k*17,2.6,bright)
 if(decor)star(sin(p*cycle)*x*.84,-y,21,decor,p)
}
// Ribbons move under the type. The light is clipped to the brass foil and never covers the letters.
function foil(w,h,u,alpha){
 layer(0,0,0,1,()=>{
 c.beginPath();c.roundRect(-w/2,-h/2,w,h,12);c.clip()
 let x=(u-.5)*(w+380)
 c.fillStyle=grad(x-122,-42,x+120,46,'#fff3ab00','#fff8cf42','#fffbe9bb','#fff4bb3a','#fff7b600')
 c.fillRect(-w/2,-h/2,w,h)
 },alpha)
}
function snowfall(w,h,u,focus){
 for(let s of [-1,1]){
 let x=s*(w*.5-32)
 layer(x,-h*.5,0,1,()=>{
 for(let n=0;n<9;n++){
 let v=fract(u+n/9),dx=s*(n*4+17*sin(v*3))
 dot(dx,v*v*112,rnd(n+15)*4+2,'rgba(255,255,255,'+sin(v*PI)+')')
 }
 star(0,-3,16,.86,p)
 },focus)
 }
}
function rolling(r,rows){
 const m=r.mode,[bg,ink,fg,hi]=r.palette,u=fract(beat),H=145*(nv.lh||1)
 const last=rows.length-1,wrap=(!noWrap&&last===floor(beat))?ease((u-.65)/.35):0
 const v=r.variant||0
 const step=[.12*u+.88*ease((u-.45)/.55),u,ease(u),ease((u-.56)/.44),.45*u+.55*ease((u-.36)/.64),ease((u-.18)/.78),.2*u+.8*ease((u-.52)/.48),ease((u-.27)/.73)][v]
 let slide=min(last,floor(beat)+step)
 const mid=1181,Y=mid-468
 if([1,3,4,5,7,10,11,13,14,15].includes(m)){
 layer(540,mid,0,1,()=>{
 let g=grad(0,-456,0,456,ink+'00',ink+'db',ink+'f6',ink+'cb',ink+'00')
 if(m===4){c.beginPath();c.moveTo(-457,433);c.lineTo(-457,-291);c.quadraticCurveTo(-448,-417,0,-494);c.quadraticCurveTo(448,-417,457,-291);c.lineTo(457,433);c.fillStyle=g;c.fill();c.strokeStyle=GOLD;c.lineWidth=3;c.stroke()}
 else plate(932,912,g,45)
 for(let s of [-1,1]){
 if(m===1||m===11||m===15)line([[s*433,-397],[s*433,398]],GOLD,3)
 if(m===5||m===13){layer(0,s*426,0,1,()=>plate(977,25,grad(0,-13,0,13,'#804121','#ffe4ad','#b66a34'),14));if(m===13)star(s*427,s*405,23,.6+.4*sin(p*cycle),p)}
 if(m===10||m===11)for(let j=0;j<17;j++){let a=j*49-392,x=s*(425+14*sin(j*.7+p*cycle));dot(x,a,9,j%2?GOLD:fg);light(x,a,45,max(0,cos(j*.55-p*cycle))**6)}
 if(m===14)line([[s*418,s*380],[s*418,s*(330+40*sin(p*cycle))],[s*360,s*(330+40*sin(p*cycle))]],GOLD,3)
 }
 },.95)
 }
 if(m===12)for(let s of [-1,1]){let x=540+s*457;line([[x,Y],[x,Y+922]],GOLD,5);for(let j=0;j<19;j++)dot(x,Y+fract((j-slide)/19)*921,5,GOLD)}
 c.save();c.beginPath();c.rect(15,Y,1050,936);c.clip()
 function verse(cursor,opacity){
 const pivot=last<5?last*.5:max(2.32,min(last-2.32,cursor))
 for(let j=-3;j<=4;j++){
 let id=floor(pivot)+j,dy=id-pivot,z=abs(dy),focus=ease(1-abs(id-cursor)),s=id%2?1:-1
 if(id<0||id>last)continue
 let a=opacity*ease((3.32-z)/.78)*(.77+.23*focus)
 if(a<.01)continue
 let txt=rows[id]
 let x=540,rot=0,k=.86+.14*focus,sy=1,shift=dy*H
 if(v===1)k=.94+.06*focus
 if(v===2||v===6){k*=1-.058*z;sy*=1-.055*z}
 if(v===3||v===5)x+=s*(1-focus)*(v===3?38:-36)
 if(v===4||v===7)sy*=.79+.21*focus
 if(m===1)x+=s*(53-30*focus)
 if(m===15)x+=s*108*(1-focus)
 if(m===8){sy=cos(dy*.309);shift=467*sin(dy*.316)}
 if(m===6)sy=.74+.26*focus
 if(m===9)rot=.022*s*(1-focus)
 if(m===4)k-=z*z*.012
 if(m===2)x+=s*(1-focus)*38
 let bare=[1,3,4,5,7,10,11,13,14,15].includes(m)
 layer(x,mid+shift,rot,k,()=>{
 let W=m===15?732:m===12?683:m===10||m===11||m===3?762:810
 c.font=fontFor(r,79)
 let w=m===12?851:[6,8,9].includes(m)?W+72:min(W,c.measureText(txt).width)+99
 if(!bare){
 banner(w,133,m,bg,ink,hi,focus)
 if([2,6,8].includes(m))foil(w,127,ease(u*1.25),focus*.85)
 if(m===0)snowfall(w,133,u,focus)
 if(m===12){
 for(let d of [-1,1])line([[d*358,-49],[d*358,49]],GOLD,2)
 c.font=fontFor(r,29);c.fillStyle=fg;c.fillText(String(id+1).padStart(2,'0'),-386,11)
 dot(387,0,16,ink);star(387,0,18+13*hit,focus,p)
 }
 if(m===6){
 let y=sin(PI*focus)*36
 c.fillStyle=grad(-w/2,0,-w/2+80,0,'#301d183f','#fffded00')
 c.fillRect(-w/2,-64,80,128)
 c.fillStyle=grad(0,59-y,0,65,'#fff8dd','#c69969')
 let x=w/2;c.beginPath();c.moveTo(x-12-y,63);c.lineTo(x,48-y);c.lineTo(x,63);c.fill()
 }
 if(m===9&&focus>.08)layer(w/2-12,-45,-.33,.82+.18*focus,()=>{dot(0,0,39,'#851124');dot(0,0,33,'#dc3435');dot(0,0,28,'#ad101a');star(0,0,24)},focus)
 }
 else if(m===4||m===5||m===15||m===11||m===7){
 layer(0,0,0,1,()=>{plate(W+36,132,grad(-425,0,425,0,bg+'00',hi+'2b',hi+'52',hi+'2b',bg+'00'),16)
 for(let d of [-1,1])line([[-W*.45,d*65],[W*.45,d*65]],GOLD,2)},focus)
 }
 if([1,4,10,11].includes(m)&&focus>.01){
 layer(0,0,0,1,()=>{
 const sheen=grad(-445,0,445,0,'#ffe299','#fff5c2','#99edd7')
 plate(W+38,127,sheen,19,'#fff5df',2)
 let x=-383+766*out(u*1.21);star(x,-60,33,1,p)
 },focus)
 }
 if(m===3&&focus>.05){
 let x=-376+752*ease(u*1.4)
 layer(x+38,61,.07*sin(beat*T),1,()=>star(0,0,17,1,p),focus)
 }
 if(m===5&&focus>.05){
 for(let s of [-1,1]){let x=s*(402+6*sin(beat*T));star(x,0,30,focus,p);star(x-21*s,0,12,focus,p)}
 }
 if(m===10&&focus>.05){
 for(let i=0;i<=18;i++){let x=42*(i-9);dot(x,-61,4,'#fdebaf');light(x,-61,22,focus*max(0,cos(i*.49-6*u))**4)}
 }
 if(m===11&&focus>.01)layer(411,0,0,1,()=>dot(0,0,8,GOLD),focus)
 if(m===7||m===1||m===15)star(-W/2-18,0,35,focus,p)
 if(m===14&&focus>.12)layer(-w*.48,0,p,focus,()=>plate(20,20,GOLD,5))
 let lit=[1,4,10,11].includes(m)&&focus>.5
 if([3,7,13].includes(m)&&focus>.04)layer(0,0,0,1,()=>{line([[-365,57],[-365+730*out(u*1.25),57]],GOLD,3);star(-365+730*out(u*1.25),57,25)},focus)
 label(r,txt,W,r.language==='km'?68:79,lit?'#16342e':focus>.53?hi:fg,!lit&&bare&&r.color!==7&&r.color!==3?7:0,m===13&&focus>.71?out(u*1.4):1)
 },a,k*sy)
 }
 }
 verse(slide,1-wrap)
 if(wrap)verse(0,wrap)
 c.restore()
}


function captions(r,rows){
 let [bg,ink,fg,hi]=r.palette,m=r.mode,u=fract(beat),idx=floor(beat)*2,exit=ease((u-.86)/.14)
 for(let h=0;h<2;h++){
 let txt=rows[idx+h];if(!txt)continue
 let s=h?1:-1,v=clamp((u-h*.077)/.224),e=out(v),f=1-e,j=1-exit
 const soloCap=!rows[idx+1];let x=540,y=soloCap?1191:(1191+s*(m===8||m===14?103:89)*(nv.lh||1)),rot=0,k=1,sy=1
 if(m===0){rot=s*.51*f;x-=380*rot;y-=154*f}
 if(m===1){y-=272*f;sy=1+.084*sin(v*T)*sin(v*PI)}
 if(m===2)sy=sin(e*PI/2)
 if(m===4)x+=s*586*f
 if(m===5){x+=s*55;y+=s*(147*f+32);x-=130*f}
 if(m===6){x+=s*131*f;y-=104*f}
 if(m===7){x-=954*f;x+=1045*exit}
 if(m===8){k=.65+.35*e;rot=s*(.76*f+.039)}
 if(m===10){sy=sin(e*PI/2);y+=s*69*(1-sy)}
 if(m===11)y+=83*f
 if(m===13){k=1-f+.193*sin(v*PI*2.5)*(1-v);y-=93*f}
 if(m===14){rot=s*(.035+.16*f);x+=250*f}
 if(m===15){x+=s*(961*f-648*exit);y+=41*f}
 let q=r.variant||0
 if(q===1)y+=s*115*f
 if(q===2){x+=s*154*f;k*=.91+.09*e}
 if(q===3)sy*=1-.68*f
 if(q===4){x-=s*90*f;rot+=s*.19*f}
 if(q===5){x+=s*260*exit;y+=72*f}
 if(q===6)k*=1+.31*f
 if(q===7){y-=s*171*exit;k*=1-.2*f}
 if(q===8){rot-=.12*f;x+=280*f}
 if(q===9){y+=s*123*f;sy*=1-.6*exit}
 layer(x,y-59*exit,rot,k,()=>{
 let sz=r.language==='km'?81:h?106:94,W=m===5?756:850
 if(q===2||q===7)sz*=h?.86:1.04
 if(q===4||q===6)sz*=h?1.05:.84
 c.font=fontFor(r,sz)
 let w=min(W,c.measureText(txt).width)+110
 if(m===3||m===9||m===6){
 c.beginPath()
 if(m===9){for(let d=0;d<10;d++)c.rect(-509+d*102,-103,103,206*ease(1.7*v-.07*d))}
 if(m===3)c.rect(-500,-103,1000*out(v),206)
 if(m===6){c.moveTo(-585,-100);c.lineTo(-542+1180*e,-100);c.lineTo(-632+1180*e,100);c.lineTo(-585,100)}
 c.clip()
 }
 let plain=[3,5,7,11,12,15].includes(m)
 if(!plain){
 banner(w,153,m,bg,ink,hi,1-exit)
 if(m===1)snowfall(w,153,u,j)
 if([0,4,6,8,13].includes(m))foil(w,149,clamp((u-.13-.13*h)*2.15),.83)
 if(m===14)for(let z=0;z<6;z++)dot(w/2-24,z*19-48,4,'#b88f6b')
 if(m===8)for(let d of [-1,1])dot(d*(w/2-25),0,7,GOLD)
 if(m===2||m===10){
 let y=m===2?0:s*70
 line([[0,y-6],[0,y+6]],'#945517',2)
 if(m===2){let r=96*(1-v);plate(r,148,grad(-r,0,r+1,0,'#6f3a1800','#6f3a184f','#6f3a1800'),0)}
 }
 }
 else{
 if(m===5){line([[-w/2+4,69],[-w/2+4,-73],[w/2-19,-73]],GOLD,3);star(-w/2+4,-73,23,1,p)}
 if(m===7||m===15){
 let y=s*79,q=out(v)
 line([[-w*.47,y],[w*.47,y]],GOLD,3)
 if(m===7)for(let j=0;j<33;j++)dot(w*(j/34-.47),y,4,j/33<q?GOLD:'#9c8552')
 else{for(let j=0;j<12;j++)star((q-.5)*w-s*j*13,y+7*sin(p*cycle+j),18-j,1-j/12,p)}
 }
 plate(w+100,155,grad(-w*.6,0,w*.6,0,ink+'00',ink+'d0',ink+'f0',ink+'d0',ink+'00'),22)
 if(h===1&&![5,7,15].includes(m)){let q=out((u-.14)*3);line([[-w*.39,82],[0,66,w*.39*(2*q-1),78]],GOLD,5);flare(w*.39*(2*q-1),78,36)}
 }
 if(m===12&&r.language==='vi'){
 let full=txt.split(' '),a=c.measureText(txt).width,z=min(1,W/a),left=-a/2
 c.scale(z,z)
 for(let j=0;j<full.length;j++){
 let d=full[j],b=c.measureText(d).width,pr=out(3*v-1.95*j/full.length)
 layer(left+b/2,(1-pr)*61,0,1,()=>label(r,d,b+4,sz,j===floor(full.length*u)?hi:fg,7),pr)
 left+=c.measureText(d+' ').width
 }
 }else label(r,txt,W,sz,h?hi:fg,plain?8:0,m===11||m===12?ease((u-h*.14)*1.75):1)
 if(m===3||m===6)flare(-493+978*e,0,103*(1-v))
 if(m===1)snow(18,0,-121,w,103,4+h)
 if(m===0||m===13||m===4){for(let s of [-1,1])star(s*(w*.5-13),0,34+18*sin(aBeat()+s),1,p)}
 },min(1,v*6)*j,k*sy)
 }
}
function aBeat(){return beat*T}
// Prayer typography. All ornament is drawn inside the geometry of the type or its reading panel.
function prayerDraw(r){
 const m=r.mode,km=r.language==='km',N=r.lines.length
 const count=m<5?Math.ceil(N/2):N,phase=t*count,page=customPage!=null?customPage:floor(phase),u=customU!=null?customU:fract(phase)
 const ivory=nv.tc||'#fff7de',black='#151321',gold=nv.hc||'#f6d181'
 const gilt=(w=460)=>nv.hc?nv.hc:grad(-w,0,w,0,'#aa6329','#ffde8a','#fffad0','#ce8c43','#fff1aa','#8e542a')
 function fill(path,color,edge,width=2){
  if(nv.boxOn===false&&color&&edge&&width>=3)return
  const path2=typeof path==='string'?new Path2D(path):path
  c.save()
  if(nv.bo!=null&&color&&edge&&width>=3)c.globalAlpha*=clamp(nv.bo/100)
  if(color){c.fillStyle=(nv.bc&&edge&&width>=3)?nv.bc:color;c.fill(path2)}
  if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke(path2)}
  c.restore()
 }
 function rect(x,y,w,h,color,rad=8,border=null,weight=2){
  layer(x,y,0,1,()=>plate(max(1,w),h,color,rad,border,weight))
 }
 function shade(w,h,col='#08071c'){
  if(nv.boxOn===false)return
  const useCol=nv.bc||col
  let a=c.createRadialGradient(0,0,2,0,0,w*.61)
  a.addColorStop(0,useCol+'f2');a.addColorStop(.55,useCol+'c8');a.addColorStop(1,useCol+'00')
  layer(0,0,0,1,()=>{c.fillStyle=a;c.fillRect(-w,-w,w*2,w*2)},nv.bo!=null?clamp(nv.bo/100):1,h/w)
 }
 function jewel(x,y,a,col=gold){
  layer(x,y,PI/4,1,()=>{plate(a,a,col,1.8);plate(a*.52,a*.52,'#fffbe0',1)})
 }
 function pearl(x,y,r,lit){
  if(lit)halo(x,y,r*3.5,'#ffb02a',lit)
  let g=c.createRadialGradient(x-r*.35,y-r*.5,0,x,y,r)
  for(let [k,col] of [[0,'#fff'],[.3,lit?'#fff2ac':'#fff8e6'],[.74,lit?'#e6a431':'#ab9988'],[1,'#634224']])g.addColorStop(k,col)
  dot(x,y,r,g)
 }
 function rule(y,w,hot,progress){
  let v=clamp(progress),x=(v-.5)*w
  line([[-w/2,y],[w/2,y]],grad(-w/2,0,w/2,0,hot+'00',hot,hot,hot+'00'),2.3)
  if(v>0&&v<1){line([[x-w*.12,y],[x,y]],grad(x-w*.12,0,x,0,hot+'00','#fffbc7'),4);star(x,y,26,sin(v*PI),p)}
 }
 function measure(raw,size,width){
  let manual=raw.match(/\[([^\]]+)\]/),txt=raw.replace(/\[([^\]]+)\]/g,'$1')
  let lo=txt.toLocaleLowerCase(),word=manual?.[1]||r.emphasis.find(w=>lo.includes(w.toLocaleLowerCase()))
  let index=manual?manual.index:word?lo.indexOf(word.toLocaleLowerCase()):0
  c.font=fontFor(r,size)
  const effW=width*(nv.wrapScale||1)
  let sz=size*min(1,effW/max(1,c.measureText(txt).width))
  c.font=fontFor(r,sz)
  let a=c.measureText(txt)
  const limit=m>=5?84:m===1?105:123
  if(a.actualBoundingBoxAscent+a.actualBoundingBoxDescent>limit){
   sz*=limit/(a.actualBoundingBoxAscent+a.actualBoundingBoxDescent)
   c.font=fontFor(r,sz);a=c.measureText(txt)
  }
  let w=a.width,y=(a.actualBoundingBoxAscent-a.actualBoundingBoxDescent)/2
  let left=c.measureText(txt.slice(0,index)).width-w/2,right=w/2-c.measureText(txt.slice(index+(word?.length||txt.length))).width
  return {txt,sz,w,y,left,right,word,half:(a.actualBoundingBoxAscent+a.actualBoundingBoxDescent)/2}
 }
 // Keep Khmer clusters and Vietnamese diacritics intact, including during highlight wipes.
 function ink(l,base,accent,progress,stroke=0,depth=0){
  if(nv.tc)base=nv.tc
  if(nv.hc&&accent)accent=nv.hc
  c.save();c.font=fontFor(r,l.sz);c.textAlign='center';c.textBaseline='alphabetic'
  if(nv.boxOn===true&&m===0){
   const bw=l.w+48,bh=l.sz*1.32+18
   c.save();c.beginPath();c.roundRect(-bw/2,-bh/2,bw,bh,nv.br!=null?nv.br:14);c.fillStyle=hexRgba(nv.bc||'#181818',(nv.bo!=null?nv.bo:85)/100);c.fill();c.restore()
  }
  const effOut=nv.strokeOn===false?0:(nv.strokeOn===true?(nv.sw!=null?nv.sw:max(4,stroke||6)):stroke)
  if(depth&&nv.strokeOn!==false){c.fillStyle=nv.sc||'#371d18';c.fillText(l.txt,0,l.y+depth)}
  if(effOut>0){c.lineWidth=effOut;c.strokeStyle=nv.sc||'#100d1ccb';c.strokeText(l.txt,0,l.y)}
  c.fillStyle=base;c.fillText(l.txt,0,l.y)
  if(l.word&&accent&&progress>0){
   let q=clamp((u-.14)/.65),mid=(l.left+l.right)/2,rad=(l.right-l.left)*.5
   let hh=l.half+8,amt=sin(PI*q)
   const sacred=/Chúa|Giêsu|ព្រះយេស៊ូ|ព្រះអង្គ/i.test(l.word)
   if(/bình an|sức khỏe|សុខសាន្ត/i.test(l.word)){
    for(let j of [-1,1])line([[mid,hh],[mid+j*rad*.48*q,hh+10*amt,mid+j*rad*q,hh]],m===7?'#8d341c':'#ffeb95',2.8)
   }else if(/amen|អាម៉ែន/i.test(l.word)){
    for(let d of [-1,1])jewel(mid+d*(rad+24+29*(1-out(q))),0,12*ease(q*3))
   }else if(/Maria|Mẹ|ព្រះនាងម៉ារី/i.test(l.word)){
    for(let j=0;j<5;j++)star(mid+(j-2)*min(36,rad*.42),hh,6+3*cos(T*q+j),amt,p)
   }else if(sacred||/Giáng Sinh|បុណ្យណូអែល/i.test(l.word)){
    let xx=mid+rad*(2*ease(q)-1)
    star(xx,-hh,amt*18,1,p)
   }
  }
  if(accent&&progress>0){
   let w=(l.right-l.left+6)*out(progress)
   c.beginPath();c.rect(l.left-3,-140,w,280);c.clip()
   c.fillStyle=accent;c.fillText(l.txt,0,l.y)
   if(progress<.76){let x=l.left-3+w;c.fillStyle=grad(x-49,0,x,0,'#fffcec00','#fffce1');c.fillText(l.txt,0,l.y)}
  }
  c.restore()
 }
 function frosted(x,y,w,q){
  const n=Math.ceil(w/32),dx=w/n
  c.save();c.translate(x-w/2,y);c.beginPath();c.moveTo(0,5)
  for(let j=0;j<n;j++){
   let xx=j*dx
   c.quadraticCurveTo(xx+dx*.35,11+12*rnd(j),xx+dx,5+5*rnd(j+12))
  }
  for(let j=n;j>=0;j--)c.lineTo(j*dx,-6-rnd(j+62)*5)
  c.closePath();c.fillStyle=grad(0,-9,0,19,'#fff','#f7fdff','#89c0dc');c.fill()
  for(let k=0;k<24;k++){
   let a=fract(q+rnd(k)),b=(rnd(k+154)*.9+.05)*w
   dot(b+sin(a*4+k)*14,-8-(1-a)**2*100,1+4*rnd(k+16),'rgba(246,253,255,'+sin(a*PI)+')')
  }
  c.restore()
 }
 function outer(w,h,d=15){
  let path=new Path2D()
  for(let [x,y] of [[-w+d,-h],[w-d,-h],[w,-h+d],[w,h-d],[w-d,h],[-w+d,h],[-w,h-d],[-w,-h+d]])path.lineTo(x,y)
  path.closePath();return path
 }
 function stars12(w,y,q){
  for(let i=0;i<12;i++){
   let f=i/11,x=(f-.5)*w,k=clamp((q-f*.38)*5),l=cos(p*4-i*.6)**12
   let yy=y+38*(2*f-1)**2
   layer(x,yy,.1*sin(p),k+.23*l,()=>{
    let path=new Path2D()
    for(let n=0;n<10;n++){
     let a=n*PI/5,r=n%2?6:15;path.lineTo(sin(a)*r,-cos(a)*r)
    }
    path.closePath();fill(path,'#ffe49a','#fffacd',1)
    halo(0,0,27,'#ffb548',.32+l*.6)
   },k)
  }
 }
 function verse(){
  const s1=r.lines[2*page],s2=r.lines[2*page+1]||'',solo=!s2
  const appear=out(u/.18),next=out((u-.083)/.19),exit=ease((u-.84)/.16)
  const hi=clamp((u-.115)/.4),glint=fract(u*1.18)
  const primary=(m===1||m===2)&&!solo?0:1
  const x1=measure(s1,km?m===1?103:85:m===1?132:m===2?114:94,m===3?742:847)
  const x2=measure(s2,km?102:m===0||m===3?157:120,m===3?744:855)
  let focus=solo?x1:primary?x2:x1
  const alpha=ease(u/.083)*(1-exit)
  layer(540,1093-53*exit,0,1,()=>{
   if(m===0){
    shade(1110,590,'#4a0617')
    let delta=out((u-.11)/.22)
    layer(0,soloy(-98)+40*(1-appear),0,appear,()=>ink(x1,ivory,x1.word?'#ffdb81':null,hi,7,4))
    if(!solo)layer(0,49+58*(1-next),0,.88+.12*next,()=>{
     const a=(u-.38)*2120
     let gild=grad(0,-72,0,80,'#fffff2','#fff0ab','#e4a43c','#ffe18c','#fff9ca')
     ink(x2,gild,x2.word?'#ffdd84':null,hi,12,9)
     c.save();c.beginPath();c.rect(a-72,-133,138,266);c.clip()
     ink(x2,grad(a-72,-24,a+64,15,'#fffeda00','#fff','#fffeec00'),null,1);c.restore()
     for(let s of [-1,1]){
      let X=s*(x2.w*.5+30)
      for(let j=0;j<9;j++){
       let ang=PI*(j/8-.5),len=(20+76*(1-abs(j-4)/5))*delta
       line([[X+s*12*cos(ang),12*sin(ang)],[X+s*len*cos(ang),len*sin(ang)]],j%2?'#fff6be':'#eab455',j%2?1.5:3)
      }
     }
    },next)
    rule(solo?83:161,(min(845,focus.w+45))*appear,gold,glint)
    jewel(0,solo?83:161,15)
   }
   if(m===1){
    let W=max(610,x1.w+119),H=205
    layer(0,soloy(-47),0,.78+.22*appear,()=>{
     let w=W/2,h=H/2,arch=new Path2D()
     arch.moveTo(-w,h);arch.lineTo(-w,-h+48);arch.quadraticCurveTo(0,-h-91,w,-h+48)
     arch.lineTo(w,h);arch.quadraticCurveTo(0,h+18,-w,h);arch.closePath()
     fill(arch,grad(0,-125,0,106,'#091d4b','#084e89','#083872','#081f47'),gilt(),6)
     stars12(w*1.64,-132,u*2.4)
     for(let s of [-1,1]){pearl(s*(w-21),13,8,.3);line([[s*(w-9),-44],[s*(w-9),h-9],[s*(w-75),h-6]],'#e3d193',1.6)}
     ink(x1,'#f3fcff',grad(0,-54,0,44,'#fffdeb','#ffe4a3','#ffcc72'),hi,0,3)
    })
    if(!solo)layer(0,129+72*(1-next),0,next,()=>{
     let w=x2.w+83
     plate(w,133,grad(0,-60,0,60,'#ffffff','#ecf6fe','#b6dded'),66,'#e9c57a',4)
     ink(x2,'#092858',x2.word?'#8a1b3d':null,hi)
     rule(64,w*.82,'#ffedbd',glint)
    })
   }
   if(m===2){
    for(let j=0;j<(solo?1:2);j++){
     let l=j?x2:x1,k=j?next:appear,s=j?1:-1,W=l.w+107,Y=soloy(j?86:-87)
     layer(s*(1-k)*295,Y-98*(1-k)+10*sin(clamp((u-.04*j)*3)*T)*(1-u),0,1,()=>{
      rect(0,9,W,151,'#081e1d',22)
      plate(W,151,grad(0,-78,0,81,'#1a7760','#005643','#003831'),22,gilt(),5)
      rect(0,0,W-19,134,'transparent',17,'#9fd0aa77',2)
      frosted(0,-77,W-18,u*2+j*.44)
      let a=(l.right+l.left)/2,w=l.right-l.left
      if(l.word&&!km)rect(a,4,(w+26)*out(hi),min(115,l.sz+21),'#8f1725',18,'#f6cb75',2)
      ink(l,'#fffbed',l.word?'#fff0ac':'#ffe6a5',hi,4,2)
      star((glint-.5)*W,-78,27,sin(glint*PI),p)
     },k)
    }
   }
   if(m===3){
    let Y=soloy(-72),q=clamp(u/.32)
    shade(1210,606,'#07111d')
    let X=-min(436,max(x1.w,x2.w)*.5+85)
    const bar=(x,y,a,b)=>{line([[x,y],[a,b]],'#44121c',23);line([[x,y],[a,b]],'#f3ae46',15);line([[x,y],[a,b]],'#fff9d4',5)}
    let to=-210+420*out(q),hor=out((q-.21)/.55)
    bar(X,-210,X,to);bar(X-hor*57,-81,X+hor*57,-81)
    for(let [x,y] of [[X,-209],[X,to],[X-hor*57,-81],[X+hor*57,-81]])jewel(x,y,15)
    for(let j=0;j<2;j++){
     let f=fract(u*2+j*.5)
     star(X,-195+385*f,17,sin(f*PI)*q,p)
    }
    star(X,-81,39+12*cos(u*T*2),q,p)
    for(let j=0;j<(solo?1:2);j++){
     let l=j?x2:x1,k=j?next:appear
     layer(49,solo?0:j?76:Y,0,1,()=>{
      c.beginPath();c.rect(-435,-118,880*k,236);c.clip()
      ink(l,'#fffdf3',j?'#ffcf56':'#a8efff',hi,13,8)
      if(j||solo){line([[-l.w/2,100],[-l.w/2+l.w*k,100]],'#ffd587',5);flare(-l.w/2+l.w*k,100,42*sin(k*PI))}
     })
    }
   }
   if(m===4){
    let W=max(738,max(x1.w,x2.w)+100),pulse=page%4
    layer(0,0,0,1,()=>{
     fill(outer(W*.5,209,48),grad(0,-218,0,200,'#2f164f','#5c2669','#2b174b','#170f35'),gilt(),5)
     fill(outer(W*.5-11,198,42),null,'#f8c7a377',2)
     layer(0,soloy(-86)+34*(1-appear),0,1,()=>ink(x1,ivory,x1.word?'#ffdfa8':null,hi),appear)
     if(!solo)layer(0,51+55*(1-next),0,1,()=>ink(x2,ivory,pulse===2?'#ffadc7':'#ffe193',hi,0,4),next)
     for(let j=0;j<4;j++){
      let x=(j-1.5)*W*.19,y=153,d=W*.16,col=j===2?'#ff8eb4':'#bd97ff'
      let f=j<pulse?1:j===pulse?out(u/.69):0
      rect(x,y,d,11,'#211531',6,col,1)
      if(f>0)rect(x-(1-f)*d/2,y,d*f,10,col,5)
      if(j<=pulse)layer(x,y-2,0,1,()=>{
       const z=j===pulse?out(u/.31):.64,tip=5*sin(17*p+j)+2*cos(29*p)
       halo(0,-13,51,col,.57+.24*cos(19*p+j))
       layer(0,0,0,z,()=>{
        let path=new Path2D();path.moveTo(0,0);path.bezierCurveTo(-17,-7,-6,-16,tip,-34);path.bezierCurveTo(tip+1,-22,19,-9,0,0)
        fill(path,grad(0,-36,0,0,'#ffb34d','#ffed90','#fffbdd'))
       })
      })
      if(j===pulse)star(x+d*(f-.5),y,16+4*sin(19*p),1,p)
     }
    },1,max(.07,appear))
   }
  },alpha)
  function soloy(y){return solo?0:y}
 }

 function reader(){
  const last=N-1,fade=(!noWrap&&page===last)?ease((u-.66)/.34):0
  const d=m===6?ease((u-.52)/.48):m===7?.33*u+.67*ease((u-.34)/.66):m===8?ease((u-.48)/.52):m===9?ease((u-.58)/.42):ease((u-.44)/.56)
  const active=min(last,page+d),h=m===6?124:146,Y=m===6?106:0
  const pivot=f=>last<=4?last/2:max(2,min(last-2,f)),offset=f=>Y+h*(f-pivot(f))
  const pos=offset(active)*(1-fade)+offset(0)*fade
  function pane(){
   let arch=new Path2D('M-456 440V-171Q-422 -393 0 -486Q422 -393 456 -171V440Z')
   fill(arch,grad(0,-450,0,442,'#102c5a','#112345ef','#0b183eee','#111637f4'),gilt(),6)
   c.save();c.clip(arch)
   for(let s of [-1,1])layer(0,0,0,s,()=>{
    for(let j=0;j<11;j++){
     let y=-193+j*62,col=['#1f84bb','#c14540','#72308b','#0b978f'][j%4]
     let a=clamp(1-abs(10*(active/max(1,last))-j)*.38)
     fill('M427 '+y+'l30 31 -30 31 -30 -31Z',col,'#dfa05c',2)
     halo(427,y+31,45,'#ffc469',a*(1-fade));star(427,y+31,16,a*(1-fade))
    }
    for(let j=0;j<5;j++){
     let a=j*.195+.02,b=a+.16,r=367
     let x=r*sin(a),y=-135-r*cos(a),X=r*sin(b),yy=-135-r*cos(b)
     let path=new Path2D();path.moveTo(0,-234);path.lineTo(x,y);path.lineTo(X,yy);path.closePath()
     fill(path,['#095589','#982f47','#176783','#4a3485','#127879'][j],'#bd9358',3)
    }
    line([[0,-252],[245,-257,396,-223],[396,432]],'#f7ca78',4)
   },1,1)
   for(let j=0;j<12;j++){
    let q=T*j/12
    layer(0,-354,q,.82,()=>{
     fill('M0 -8 Q-44 -66 0 -111 Q44 -66 0 -8',j%2?'#be3951':'#126ba2','#efc675',3)
     halo(0,-72,46,'#ffd06a',.15+.78*max(0,cos(q-p*3))**5)
    })
   }
   pearl(0,-354,19,.96);halo(0,-354,79,'#ffde9f',.7)
   for(let d of [-1,1])line([[d*400,-184],[d*400,433]],'#efc375',2)
   c.restore()
  }
  function paper(){
   rect(0,14,906,850,'#481e18',20)
   rect(0,4,904,848,'#c9944d',17,'#ffdf95',3)
   for(let j=0;j<4;j++)rect(0,4-j*3,895-j*5,846-j*4,'#ebd1a4',14,'#85522c',1)
   let g=grad(-443,0,443,0,'#b77f49','#f8e0b7','#fff7e7','#fff4de','#f8e6c7','#efc895')
   plate(879,824,g,13,'#ffe8bc',2)
   for(let j=0;j<365;j++)dot((rnd(j)-.5)*854,(rnd(j+3)-.5)*796,.7+rnd(j+78),'#71380016')
   for(let s of [-1,1]){
    for(let dx of [0,6])line([[(403+dx)*s,-390],[(403+dx)*s,390]],'#93612399',1.8)
    line([[-386,s*385],[386,s*385]],'#9b653b88',2)
    for(let d of [-1,1])jewel(d*405,s*385,12,'#9d5d32')
   }
   layer(388,pos,0,1,()=>{
    c.fillStyle=grad(-20,0,23,0,'#75111e','#e33535','#8e1126')
    c.fillRect(-18,-427-pos,38,427+pos)
    fill('M-18 -6H20V72L1 55 -18 72Z',c.fillStyle)
    line([[-12,-423-pos],[-12,55]],'#f7ca86',2)
    jewel(1,9,15)
   })
  }
  function beads(){
   fill(outer(457,435,36),grad(0,-432,0,431,'#0f372cf5','#114b3af5','#06241ff9'),gilt(),4)
   fill(outer(445,424,32),null,'#d9c2826e',1.7)
   const point=i=>[-394+12*cos(i/9*T),-338+i*676/9]
   line(Array.from({length:10},(_,j)=>point(j)),'#c69f65',4)
   let at=active*9/max(1,last)*(1-fade)
   for(let j=0;j<10;j++){
    let [x,y]=point(j),a=max(0,1-abs(j-at))
    dot(x,y,22+6*a,'#5b3c21');pearl(x,y,19+6*a,j<=at?.65:0)
   }
   let [x,y]=point(at)
   halo(x,y,64,'#ffb735',.91);star(x,y,31,.88,p)
   line([[x+19,y],[-330,y],[-315,pos]],'#ffda8b',2.5)
   jewel(-316,pos,11)
  }
  function tet(){
   let rose=grad(0,-420,0,420,'#460916e8','#951822ec','#690616f5','#370716e8')
   fill(outer(465,430,45),rose,gilt(),4)
   fill(outer(454,420,38),null,'#ffce8178',2)
   for(let d of [-1,1]){
    for(let s of [-1,1])layer(d*403,s*375,0,d,()=>{
     line([[-57,24],[24,24],[24,-57],[2,-57],[2,4],[-37,4],[-37,-18],[-17,-18],[-17,-5]],gold,3)
    },1,s)
    for(let j=0;j<N&&j<24;j++){
     let x=(j-(min(N,24)-1)*.5)*min(46,640/N)
     jewel(x,d*391,11,j<=active&&fade<.5?'#ffdb78':'#70251b')
     if(j===page)star(x,d*391,20,1-fade,p)
    }
   }
  }
  function lines(f,alpha,progress){
   const center=pivot(f)
   for(let id=max(0,floor(center)-3);id<=min(last,floor(center)+3);id++){
    let v=id-center,dist=abs(v),lit=ease(1-abs(id-f)),sz=km?66:77
    let a=ease((2.55-dist)/.55)*(.87+.13*lit)*alpha
    if(a<=0)continue
    let x=m===5?47:m===7?-18:0,y=Y+v*h
    let W=[0,0,0,0,0,687,716,695,798,721][m],scale=.90+.10*lit,sy=scale
    let sign=id%2?1:-1
    if(m===8){x+=sign*46*(1-lit);y+=10*sign*(1-lit)}
    if(m===9)x+=sign*(61-29*lit)
    if(m===7)sy*=cos(v*.185)
    let l=measure(r.lines[id],sz,W)
    let advance=clamp(progress/.55)
    layer(x,y,0,scale,()=>{
     let color=ivory,accent='#ffdf76'
     if(m===5){
      if(lit>0)layer(0,0,0,1,()=>{
       fill(outer(362,68,20),grad(0,-65,0,65,'#ffe7af','#fffce5','#efd39f'),gilt(),3)
       rule(58,615,'#be7c41',advance)
      },lit)
      if(lit>.51){color='#073b2a';accent='#af1b1d'}
     }
     if(m===6){
      if(lit>0)layer(0,0,0,1,()=>{
       rect(0,0,762,111,grad(-398,0,399,0,'#381736','#91324c','#841732','#381736'),24)
       for(let s of [-1,1]){line([[-375,54*s],[375,54*s]],gilt(),3);jewel(s*370,0,17)}
       let x=-355+710*advance
       halo(x,38,89,'#ffc964',.36);star(x,54,19)
      },lit)
     }
     if(m===7){
      color='#382012';accent='#ae1b26'
      if(lit>0)layer(0,0,0,1,()=>{
       let x=-368+736*ease(advance)
       rect((x-368)/2,3,x+368,106,'#e3a03946',5)
       line([[-352,53],[x-18,53]],'#8f3515',2.2)
      },lit)
     }
     if(m===8){
      let w=max(292,l.w+85)
      rect(0,8,w,126,'#521024',21)
      plate(w,125,grad(0,-60,0,60,'#c42134','#921124','#5b0919'),21,gilt(),3)
      frosted(0,-62,w-19,fract(t*8+id*.61))
      if(lit>0)layer(0,0,0,1,()=>{
       let x=(advance-.5)*(w-30)
       line([[-w/2+15,60],[x,60]],gold,4)
       for(let k=1;k<12;k++)dot(x-7*k,60+6*sin(k+u*T),3*(1-k/12),gold)
       star(x,60,43,1,p);halo(x,60,49,'#ffd949',.7)
      },lit)
     }
     if(m===9){
      if(lit>0)layer(0,0,0,1,()=>{
       fill(outer(395,66,31),grad(0,-69,0,69,'#ffca6e','#fff2bc','#edb852'),gilt(),3)
       fill(outer(386,58,28),null,'#be6e3c',1.6)
       rule(58,622,'#fff8b5',advance)
      },lit)
      if(lit>.5){color='#4d111b';accent='#ae1224'}
      else{let s=sign*383;line([[s,-38],[s,38]],'#ffcf7c',2);jewel(s,0,17)}
     }
     ink(l,color,lit>.5?accent:null,clamp(progress*2.85),m===8?4:0)
    },a,sy)
   }
  }
  layer(540,1112,0,1,()=>{
   if(m===5)beads()
   if(m===6)pane()
   if(m===7)paper()
   if(m===9)tet()
   c.save()
   c.beginPath();c.rect(-520,m===6?-217:-380,1040,m===6?646:760);c.clip()
   lines(active,1-fade,u)
   if(fade>0)lines(0,fade,0)
   c.restore()
  })
 }
 if(m<5)verse();else reader()
}


function splitTwoBalanced(raw,isKm){
 const clean=String(raw||'').trim()
 if(!clean)return ['','']
 if(clean.includes('\n')){
  const pts=clean.split(/\r?\n/).map(s=>s.trim()).filter(Boolean)
  if(pts.length>=2)return [pts[0],pts.slice(1).join(' ')]
  return [pts[0]||'', '']
 }
 const toks=adventSplitWords(clean,isKm)
 const charLen=clean.replace(/\s+/g,'').length
 if((!isKm&&toks.length<4)||(isKm&&(toks.length<2||charLen<14)))return [clean,'']
 let bestIdx=Math.max(1,Math.floor(toks.length/2)),bestScore=Infinity
 for(let k=1;k<toks.length;k++){
  const a=adventJoinTokens(toks.slice(0,k),isKm),b=adventJoinTokens(toks.slice(k),isKm)
  const sc=Math.abs(a.length-b.length)
  if(sc<bestScore){bestScore=sc;bestIdx=k}
 }
 return [adventJoinTokens(toks.slice(0,bestIdx),isKm),adventJoinTokens(toks.slice(bestIdx),isKm)]
}
function expandScrollCues(cues,isKm){
 const outRows=[]
 for(const cue of cues){
  const s0=Number(cue.start)||0,e0=Math.max(s0+0.25,Number(cue.end)||s0+1.5)
  const raw=String(cue.text||'').trim()
  if(!raw)continue
  let parts=raw.includes('\n')?raw.split(/\r?\n/).map(x=>x.trim()).filter(Boolean):[raw]
  const refined=[]
  for(const pt of parts){
   const cLen=pt.replace(/\s+/g,'').length
   if((!isKm&&pt.length>34)||(isKm&&cLen>26)){
    const [a,b]=splitTwoBalanced(pt,isKm)
    if(b){refined.push(a,b);continue}
   }
   refined.push(pt)
  }
  const dt=(e0-s0)/Math.max(1,refined.length)
  refined.forEach((txt,idx)=>outRows.push({text:txt,start:s0+idx*dt,end:s0+(idx+1)*dt}))
 }
 return outRows
}
function mapCueU(sec,s0,e0){
 const span=Math.max(0.32,e0-s0)
 const inDur=Math.min(0.30,span*0.24),outDur=Math.min(0.20,span*0.16),holdDur=Math.max(0.06,span-inDur-outDur)
 const el=clamp((sec-s0)/span)*span
 if(el<=inDur)return (el/Math.max(0.01,inDur))*0.20
 if(el<=inDur+holdDur)return 0.20+((el-inDur)/holdDur)*0.65
 return 0.85+((el-inDur-holdDur)/Math.max(0.01,outDur))*0.149
}
function draw(canvas,baseR,seconds,adjOv={},cues=null){
 nv=adjOv||{}
 noWrap=false;customPage=null;customU=null
 const isKm=baseR.language==='km'
 let r={...baseR,duration:Number(baseR.duration)||(baseR.g==='R'?24:14),emphasis:Array.isArray(baseR.emphasis)?baseR.emphasis:[]}
 if(Array.isArray(r.palette)&&r.palette.length>=4){
  r.palette=[nv.bc||r.palette[0],nv.bc||r.palette[1],nv.tc||r.palette[2],nv.hc||r.palette[3]]
 }
 if(!['R','D'].includes(r.g))throw Error('Only subtitles can use this renderer')
 if(!cues?.length&&nv.text){
  r.lines=nv.text.trim().split(/\r?\n+/).map(s=>s.trim()).filter(Boolean)
 }else if(!r.lines?.length){
  r.lines=String(r.text||'').trim().split(/\n+/)
 }
 c=canvas.getContext('2d');c.save();c.setTransform(canvas.width/1080,0,0,canvas.height/1920,0,0);c.clearRect(0,0,1080,1920);c.lineCap=c.lineJoin='round';c.textAlign='center';c.textBaseline='alphabetic'
 try{
  let R=r.g==='R',D=r.g==='D'
  if(cues?.length){
   if(R){
    const sRows=expandScrollCues(cues,isKm)
    if(!sRows.length||seconds<sRows[0].start-0.35||seconds>sRows[sRows.length-1].end+0.45)return
    const envAlpha=ease((seconds-(sRows[0].start-0.35))/0.35)*ease(((sRows[sRows.length-1].end+0.45)-seconds)/0.45)
    c.globalAlpha*=envAlpha
    let ri=0
    for(let j=0;j<sRows.length;j++){if(seconds>=sRows[j].start)ri=j;else break}
    const curS=sRows[ri].start
    const nxtS=ri+1<sRows.length?Math.max(curS+0.25,sRows[ri+1].start):Math.max(curS+0.35,sRows[ri].end)
    const uRow=ri+1<sRows.length?clamp((seconds-curS)/(nxtS-curS)):clamp((seconds-curS)/Math.max(0.35,sRows[ri].end-curS))*0.62
    r.lines=sRows.map(x=>x.text)
    noWrap=true
    t=fract(seconds/r.duration);p=t*T;cycle=max(1,Math.round(r.duration*.4));steps=r.lines.length
    beat=ri+uRow;hit=max(0,cos(beat*T-.44))**6
    if(r.series==='prayer10'&&r.mode>=5){customPage=ri;customU=uRow;prayerDraw(r)}
    else rolling(r,r.lines)
    return
   }else{
    let ci=-1
    for(let j=0;j<cues.length;j++){
     const cs=Number(cues[j].start)||0
     const rawEnd=Number(cues[j].end)||cs+0.5
     const hasNext=j+1<cues.length
     const nxtS=hasNext?(Number(cues[j+1].start)||rawEnd):rawEnd+0.24
     const ce=(hasNext&&(nxtS-rawEnd)<=0.40)?nxtS:(rawEnd+0.24)
     if(seconds>=cs-0.04&&seconds<=ce){ci=j;break}
    }
    if(ci<0)return
    const cs=(Number(cues[ci].start)||0)-0.03
    const ce=(j=>{
     const rawEnd=Number(cues[j].end)||cs+0.5
     if(j+1<cues.length){
      const nxtS=Number(cues[j+1].start)||rawEnd
      return (nxtS-rawEnd)<=0.40?nxtS:(rawEnd+0.24)
     }
     return rawEnd+0.24
    })(ci)
    const uCue=mapCueU(seconds,cs,ce)
    const flat=[]
    for(let j=0;j<cues.length;j++){
     const [a,b]=splitTwoBalanced(cues[j].text,isKm)
     flat.push(a,b)
    }
    r.lines=flat
    t=fract(seconds/r.duration);p=t*T;cycle=max(1,Math.round(r.duration*.4));steps=cues.length
    beat=ci+uCue;hit=max(0,cos(beat*T-.44))**6
    if(r.series==='prayer10'){customPage=ci;customU=uCue;prayerDraw(r)}
    else captions(r,r.lines)
    return
   }
  }
  t=fract(seconds/r.duration);p=t*T;cycle=max(1,Math.round(r.duration*.4));steps=R?r.lines.length:D?Math.ceil(r.lines.length/2):4
  beat=t*steps;hit=max(0,cos(beat*T-.44))**6
  if(r.series==='prayer10')prayerDraw(r)
  else if(R)rolling(r,r.lines)
  else captions(r,r.lines)
 }finally{
  if('letterSpacing' in c)c.letterSpacing='0px'
  c.restore()
 }
}
return {draw}
})()

const FamilyType=(()=>{
const {sin,cos,PI,min,max,abs,floor,ceil,sqrt}=Math,T=PI*2
const sat=v=>max(0,min(v,1)),ease=v=>sat(v)**2*(3-2*sat(v)),smooth=(x,a,b)=>ease((x-a)/(b-a)),frac=x=>x-floor(x)
const pop=v=>1-Math.pow(1-sat(v),3)*cos(sat(v)*5),noise=i=>frac(sin(431.83*i+2)*51722)
let c,r,t,m,u,k,N,rows,km,phase,fv={lh:1}
const famLh=()=>{const n=Number(fv&&fv.lh);return Number.isFinite(n)&&n>0?max(0.55,min(2.4,n)):1}
const gold=['#fffed2','#ffd553','#b65a08','#fff18c','#ffbf16'],red=['#fc4841','#df041f','#990018','#c50310'],green=['#13b778','#007948','#00442c','#027e46'],blue=['#238cea','#0640aa','#091754','#084dbc'],purple=['#c94de9','#7708a3','#430764','#881f9c'],cream=['#ffdfa0','#fff8da','#fffef4','#ffe4a5']
const ivory='#fffbe6',sun='#fff138',ink='#230816'
function at(x,y,fn,s=1,sy=s,a=0,alpha=1){
 if(alpha<=0||s<.001||sy<.001)return
 c.save();c.translate(x,y);if(a)c.rotate(a);c.scale(s,sy);c.globalAlpha*=sat(alpha);fn();c.restore()
}
function path(fill,edge,w=1){
 if(fill){c.fillStyle=fill;c.fill()}
 if(edge&&w){c.strokeStyle=edge;c.lineWidth=w;c.stroke()}
}
function shape(points,f,b,w){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();path(f,b,w)}
function box(w,h,r,f,b,n){c.beginPath();c.roundRect(-w/2,-h/2,w,h,r);path(f,b,n)}
function circle(x,y,R,f,b,w){c.beginPath();c.arc(x,y,max(.05,R),0,T);path(f,b,w)}
function line(x,y,X,Y,b,w=2){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);path(null,b,w)}
function color(g,cols){cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));return g}
function grad(h,cols=gold,y=0){return color(c.createLinearGradient(0,y-h/2,0,y+h/2),cols)}
function horizon(w,cols=gold){return color(c.createLinearGradient(-w/2,0,w/2,0),cols)}
function halo(x,y,r,col='#ffcd46',a=.6){
 if(a<.01||r<1)return
 c.save();c.globalAlpha*=sat(a)
 circle(x,y,r,color(c.createRadialGradient(x,y,0,x,y,r),[col,col+'66',col+'00']));c.restore()
}
function clip(x,y,w,h,fn){if(w<=0||h<=0)return;c.save();c.beginPath();c.rect(x,y,w,h);c.clip();fn();c.restore()}
function star(x,y,R,ang=0,n=4,col=ivory){
 if(R<.3)return
 at(x,y,()=>{
 let pts=[]
 for(let j=0;j<2*n;j++){let a=j*PI/n-PI/2,d=j%2?(n===4?.22:.49)*R:R;pts.push([cos(a)*d,sin(a)*d])}
 shape(pts,col)
 },1,1,ang)
}
function twinkle(x,y,s=25,a=0){halo(x,y,s*2,'#ffb420',.57);star(x,y,s,a);star(x,y,s*.47,a+.78,4,'white')}
function gem(x,y,R,hue='#db8211',lit=false){
 if(lit)halo(x,y,R*2.7,'#ffbc32',.87)
 let g=color(c.createRadialGradient(x-R*.32,y-R*.44,0,x,y,R),['#ffffff',lit?'#fff784':'#ffefc7',hue,'#582015'])
 circle(x,y,R,g,'#fff8bd',max(1,R*.082))
}
function cross(x,y,s){
 at(x,y,()=>{let q=[[-7,-41],[7,-41],[7,-17],[29,-17],[29,-4],[7,-4],[7,45],[-7,45],[-7,-4],[-29,-4],[-29,-17],[-7,-17]]
 shape(q,grad(88),ivory,2);line(0,-37,0,40,'#fff9be',2);line(-25,-11,25,-11,'#ffffdb',2);gem(0,-11,6,'#e31517')},s)
}
function flower(x,y,R,a=0){
 at(x,y,()=>{
 for(let j=0;j<5;j++)at(0,0,()=>{
 c.beginPath();c.moveTo(0,4);c.bezierCurveTo(-51,-20,-47,-91,-9,-96);c.quadraticCurveTo(0,-81,8,-96);c.bezierCurveTo(54,-89,39,-20,0,4);path(grad(95,['#fffdb3','#ffe526','#ff9900'],-49),'#fff798',2)
 line(0,-15,0,-65,'#ffbb1d',2)
 },1,1,j*T/5)
 for(let j=0;j<9;j++){let a=j*T/9;line(0,0,cos(a)*33,sin(a)*33,'#bf4804',2);circle(cos(a)*33,sin(a)*33,4,'#a83800')}
 gem(0,0,14,'#dc4000')
 },R/100,R/100,a)
}
function dust(x,y,w,h,q,n=17,col=ivory){
 for(let i=0;i<n;i++){
 let v=frac(noise(i+55)+q),X=x+(noise(i+10)-.5)*w+sin(8*v+i)*13,Y=y+v*h
 star(X,Y,(5+noise(i+331)*10)*sin(v*PI),v*3,4,col)
 }
}
function glint(w,h,v,rad=28){
 let f=frac(v),x=w*(f-.5)
 twinkle(x,-h/2,rad*sin(PI*f)**.63,f*PI/2)
}
function plaque(w,h,r,colors,edge=gold){
 at(0,8,()=>box(w+3,h+4,r,'#3d0218b0','#350219',4))
 box(w,h,r,grad(h,edge),'#fff2a3',2)
 box(w-14,h-14,max(r-6,2),grad(h,colors),'#791508',2)
 box(w-26,h-26,max(r-13,2),null,'#fff1a9ad',2)
}
function snow(w,y,i=1){
 at(0,y,()=>{
 const n=ceil(w/31)
 for(let [dy,colors] of [[6,['#85a1c9','#4575ab']],[0,['white','#f4fcff','#c5e8ff']]]){
 c.beginPath();c.moveTo(-w/2,dy+9)
 for(let j=0;j<n;j++){
 let x=-w/2+j*w/n
 c.quadraticCurveTo(x+w/n*.38,dy-9-noise(i*16+j)*17,x+w/n,dy-6-noise(i*3+j)*7)
 }
 c.quadraticCurveTo(w/2+10,dy+11,w/2-3,dy+12)
 for(let j=n-1;j>=0;j--){
 let x=-w/2+j*w/n,b=noise(j+i*4)
 c.bezierCurveTo(x+18,dy+6,x+11,dy+8+(b>.8?28*b:12*b),x,dy+9)
 }
 c.closePath();path(grad(40,colors))
 }
 })
}
const metrics=new Map
function measure(s){
 const key=r.font+'|'+s
 if(metrics.has(key))return metrics.get(key)
 c.font='700 100px "'+r.font+'",sans-serif'
 let z=c.measureText(s)
 if(metrics.size>3200)metrics.clear()
 let v={w:z.width/100,base:(z.actualBoundingBoxAscent-z.actualBoundingBoxDescent)/200}
 metrics.set(key,v);return v
}
const clean=s=>s.replace(/[\[\]]/g,'')
function fit(s,w,fs){return min(fs*(km?.86:1),w/max(.5,measure(clean(s)).w))}
function label(s,fs,fill=ivory,edge=ink,th=8,ext,ew=0){
 s=clean(s);let f=fs,y=f*measure(s).base
 c.font='700 '+f+'px "'+r.font+'",sans-serif'
 if(ext){c.lineWidth=ew;c.strokeStyle=ext;c.strokeText(s,0,y)}
 if(edge&&th>0){c.lineWidth=th;c.strokeStyle=edge;c.strokeText(s,0,y)}
 c.fillStyle=fill;c.fillText(s,0,y)
}
function gild(s,f,colors=gold,edge='#8a0914',rim='#fff8ae',depth=9){
 at(2,depth+4,()=>label(s,f,'#611013','#450813',f*.19,'#240417bd',f*.25))
 at(0,depth,()=>label(s,f,'#9c2606','#691008',f*.17))
 label(s,f,grad(f*.93,colors),edge,f*.11,rim,f*.155)
}
function marks(s){
 if(km&&!s.includes('['))return [clean(s)]
 let words=(s.match(/\[[^\]]+\]|[^\s]+/g)||[s]).map(clean)
 if(words.length<3)return words
 let a=[]
 for(let i=0;i<words.length;){
 let pair=words.slice(i,i+2).join(' ').toLowerCase().replace(/[,.!]/g,'')
 if(/^(giáng sinh|cha mẹ|gia đình|bình an|lạy chúa|mân côi|thiên chúa|chúa giêsu|hài đồng|máng cỏ|mẹ maria|thánh giá|ông bà|chúng con|đêm nay|ngôi sao|đêm thánh|nhà con|tạ ơn|chúc lành|yêu thương|quê hương|đầu năm)$/.test(pair)){
 a.push(words.slice(i,i+2).join(' '));i+=2
 }else a.push(words[i++])
 }
 return a
}
function words(s,f,fn){
 const set=marks(s),gap=measure(' ').w*f
 let w=set.reduce((a,v)=>a+measure(v).w*f+gap,0)-gap,x=-w/2
 set.forEach((v,i)=>{let z=measure(v).w*f;at(x+z/2,0,()=>fn(v,i,set.length,z,x+z/2));x+=z+gap})
}
function wipe(s,f,v,bg,fg,edge=ink,th=8){
 let w=measure(clean(s)).w*f
 label(s,f,bg,edge,th)
 clip(-w/2-16,-f,w*sat(v)+32*sat(v),2*f,()=>label(s,f,fg,null))
}
function bulbs(w,y,count,v,bend=0,festive=false){
 let Y=x=>y+bend*(1-x*x)
 c.beginPath();c.moveTo(-w/2,y);c.quadraticCurveTo(0,y+2*bend,w/2,y);path(null,'#4c3116',9);path(null,'#fbd37d',3)
 for(let j=0;j<count;j++){
 let x=j/(count-1),h=Y(x*2-1),g=festive?['#ff3527','#ffda2a','#16ed98','#45bbff'][j%4]:'#ffcb34'
 let lit=abs(x-v)<.13
 if(festive)line((x-.5)*w,h,(x-.5)*w,h+17,'#d6af55',7)
 let yy=h+(festive?26:0)
 if(lit)halo((x-.5)*w,yy,53,g,.94)
 gem((x-.5)*w,yy,lit?15:11,g,lit)
 }
}
function ribbon(w,h,pal,v=1){
 const a=w/2,b=h/2,d=92*sat(v)
 for(let side of [-1,1]){
 c.save();c.scale(side,1)
 let lift=sin(phase*4+side)*11
 shape([[a-48,-b+36],[a+d,-b+28+lift],[a+d-30,36],[a+d,b+62+lift],[a-55,b+41]],grad(h,pal),'#ffe275',4)
 shape([[a-53,b-14],[a,b-8],[a-54,b+41]],'#640018','#fdb632',3)
 c.restore()
 }
 plaque(w,h,18,pal)
 glint(w-40,h-16,phase/T*4,27)
}
function roll(){
 let bright=smooth(u,.035,.78),adv=smooth(u,.68,1),idx=k+adv
 const finish=k===N-1?smooth(u,.77,1):0
 const anchor=1065
 // Rows sit ~1.55x their font size: flooring L at 0.6 keeps every row >= 0.92x font size (no overlap)
 const L=max(0.6,famLh())
 function windowRows(step,fun,move=idx,spread=2.15,cy=anchor){
  const effStep=step*L
  for(let j=max(0,floor(move)-3);j<min(rows.length,ceil(move)+4);j++){
   let d=j-move,a=1-smooth(abs(d),spread-.72,spread)
   if(a<=0)continue
   let hot=1-smooth(abs(d),.02,.96),v=j<k?1:j===k?bright:0
   at(0,cy+d*effStep,()=>fun(rows[j],d,j,hot,v),1,1,0,a)
  }
 }
 function page(){
 switch(m){
 case 0:{
  windowRows(169,(s,d,j,h,v)=>{
   let f=fit(s,763,97),w=max(360,measure(clean(s)).w*f+95)
   let sc=.88+.12*h
   at(0,0,()=>{
    plaque(w,149,30,red);snow(w-26,-66,j+2)
    wipe(s,f,v,'#fffef7','#fff239','#63011a',10)
    if(h>.14){glint(w-50,134,v,32*h);dust(0,-85,w,68,phase/T*7,14)}
   },sc,sc,0,.8+.2*h)
  },k+smooth(u,.74,1),1.98)
  break}
 case 1:{
  at(0,anchor,()=>{
   box(878,680,5,horizon(878,['#cb8b39','#ffe6a7','#fffde2','#ffedbb','#c98839']),'#fff1ac',5)
   box(829,680,4,null,'#a44a0f',5);box(809,680,4,null,'#bb6a23',2)
   for(let i of [-1,1])at(0,i*343,()=>{
    for(let side of [-1,1])gem(side*462,0,33,'#e29323')
    box(912,69,17,grad(70),'#6c2809',5)
    for(let x of [-428,-408,408,428])at(x,0,()=>box(16,75,6,grad(81),'#8d4809',2))
    glint(754,38,phase/T*4+i*.5,31)
   })
   box(805,116,4,grad(116,red),'#fdb930',4)
   clip(-405,-302,810,604,()=>{
    windowRows(118,(s,d,j,h,v)=>{
     let f=fit(s,750,81)
     label(s,f,'#671718',null)
     clip(-398,-58-d*118*L,796,116,()=>wipe(s,f,v,ivory,sun,'#810115',5))
    },k+.16*u+.84*smooth(u,.57,1),2.68,0)
   })
  });break}
 case 2:{
  at(0,anchor,()=>{
   bulbs(874,-351,17,bright,55,true)
   windowRows(158,(s,d,j,h,v)=>{
    let f=fit(s,835,106)
    at(0,0,()=>{
     words(s,f,(word,i,l,w)=>{
      let on=smooth(v*l-i,0,.26)*h
      at(0,-on*5,()=>label(word,f,on>.5?sun:(r.restColor||'#fff5d1'),h>.45?'#b4001c':'#00462d',15,'#160314',21),1,1+.04*on)
      if(on>.5&&v*l-i<1.05)at(0,68,()=>box(w,9,5,grad(12)))
     })
    },.88+.12*h)
   },k+smooth(u,.72,1),1.88,0)
   bulbs(857,289,17,1-bright,-33,true)
  });break}
 case 3:{
  let v=smooth(u,.38,.58)*(1-smooth(u,.87,1))
  windowRows(148,(s,d,j,h,b)=>{
   let f=fit(s,792,95)
   at(0,0,()=>label(s,f,h>.6?sun:ivory,'#30003d',14,'#22081c',18),.86+.14*h,.86+.14*h,0,.55+.45*h)
  },k+smooth(u,.8,1),1.72,915)
  at(0,1264,()=>{
   ribbon(768,178,purple);let s=r.lines.at(-1),f=fit(s,705,90)
   wipe(s,f,smooth(u,.42,.83),ivory,sun,'#39004a',10)
   for(let side of [-1,1])twinkle(side*342,-74,12+27*v,phase)
  },.94+.06*v)
  break}
 case 4:{
  let a=740,b=1360
  line(-401,a,-401,b,'#ffc65a',6)
  for(let j=0;j<10;j++){
   let y=a+61*j,v=1-sat(abs((idx/(max(1,N-1)))*9-j))
   gem(-401,y,18+v*10,v>.25?'#ffc21e':'#a4dafa',v>.1)
  }
  cross(-401,1342,1.16)
  windowRows(161,(s,d,j,h,v)=>{
   let f=fit(s,693,91),w=measure(clean(s)).w*f
   at(-326+w/2,0,()=>{
    if(h>.05)at(0,0,()=>{plaque(w+74,144,72,blue);glint(w,132,v,30)},1,1,0,h)
    wipe(s,f,v,ivory,h>.5?sun:'#b7e5ff','#05194d',12)
   })
  },idx,2.2)
  break}
 case 5:{
  windowRows(171,(s,d,j,h,v)=>{
   let f=fit(s,770,89),set=marks(s),gap=13,wd=set.map(a=>measure(a).w*f+38)
   let total=wd.reduce((a,b)=>a+b+gap,0)-gap,sc=min(1,888/total)*(.9+.1*h),x=-total/2
   at(0,0,()=>{
    set.forEach((w,i)=>{
     let b=wd[i],wave=v*set.length-i,lit=wave>.02&&h>.33,up=h*sin(PI*sat(wave))
     at(x+b/2,-17*up,()=>{
      box(b,135,37,grad(135,lit?gold:green),lit?'#fff7c2':'#afffcd',4)
      label(w,f,lit?'#860010':ivory,lit?'#fff6aa':'#022819',6)
      if(up>.1)twinkle(0,-77,33*up,phase)
     })
     x+=b+gap
    })
   },sc,sc,0,.73+.27*h)
  },k+smooth(u,.76,1),2.15)
  break}
 case 6:{
  at(0,anchor,()=>{
   plaque(899,628,95,['#300413','#a30b22','#70031b','#27030c'])
   box(890,162,18,grad(170,cream),'#ffbb27',6)
   for(let side of [-1,1])at(side*415,0,()=>{box(56,127,21,grad(110,red));cross(0,0,.78)})
   for(let j=k-3;j<=k+3;j++){
    if(!rows[j])continue
    let d=j-k-smooth(u,.59,1),a=d*.598*L
    if(abs(a)>1.55)continue
    let y=287*sin(a),f=fit(rows[j],714,91)
    at(0,y,()=>{
     label(rows[j],f,ivory,'#36000b',9)
     clip(-398,(-78-y)/cos(a),796,156/cos(a),()=>wipe(rows[j],f,j<k?1:j===k?bright:0,'#1c0d0a','#c4001e',null))
    },.87+.13*cos(a),cos(a),0,1-smooth(abs(a),1.03,1.52))
   }
   glint(768,163,bright)
  });break}
 case 7:{
  let leave=smooth(u,.65,1)
  for(let j=min(rows.length-1,k+3);j>=max(0,k-1);j--){
   let d=j-k-leave,flag=j%2?1:-1,y=1016+d*169*L
   if(d<=-1.95)continue
   let w=754,f=fit(rows[j],654,90)
   at(flag*(d>0?44:27)+max(-1.66,min(d,0))*24,y,()=>{
    box(w,164,13,'#921018','#640111',5);at(0,-8,()=>box(w,156,12,grad(152,cream),'#ffca58',5))
    box(w-23,138,8,null,'#c14b21',2)
    if(j===k){at(0,-7,()=>box(w-26,137,9,grad(139,red),'#ffda70',3));wipe(rows[j],f,bright,ivory,sun,'#810018',6)}
    else label(rows[j],f,'#450e00',null)
    flower(flag*374,-68,44+sin(phase*5+j)*6,j)
   },1,1,-flag*.032+d*.025,1-smooth(abs(d),1.25,d>0?2.68:1.7))
  }
  break}
 case 8:{
  windowRows(164,(s,d,j,h,v)=>{
   let f=fit(s,822,105),w=f*measure(clean(s)).w
   at(0,0,()=>{
    label(s,f,ivory,'#320742',19,'#0b051d',24)
    clip(-w/2-12,-f,(w+24)*v,2*f,()=>label(s,f,h>.5?sun:'#ffb2ff',null))
   },.87+.13*h,.87+.13*h,0,.78+.22*h)
  },idx,1.99)
  let f=fit(rows[k],822,105),w=f*measure(clean(rows[k])).w
  at(0,anchor+73,()=>{
   let jump=smooth(u,.73,1),left=-w/2,x=left+w*bright
   let X=x*(1-jump)-(rows[k+1]?measure(clean(rows[k+1])).w*fit(rows[k+1],822,105)/2:w/2)*jump
   for(let j=1;j<23;j++){
    let z=sat(bright-j*.018)
    circle(left+w*z,13*sin(z*PI)-jump*165,(1-j/23)*6*(1-jump),'#ffdb56')
   }
   let Y=13*sin(bright*PI)+87*sin(jump*PI)
   halo(X,Y,74,'#ff9723');star(X,Y,39,phase*6,5,'#ffdc34');twinkle(X,Y,24,phase)
  })
  break}
 case 9:{
  at(0,anchor,()=>{
   for(let i of [-1,1])at(i*425,0,()=>{
    box(36,662,13,grad(666),'#8c1609',4)
    for(let j=-3;j<4;j++)gem(0,j*94,12,'#f22313')
   })
   let rise=smooth(u,.74,1)
   clip(-418,-334,836,668,()=>windowRows(162,(s,d,j,h,v)=>{
    let f=fit(s,738,86),hot=j===2*k||j===2*k+1,z=smooth(u-(j%2)*.36,.01,.35)
    box(813,156,10,grad(159,hot?red:['#7a0512','#4c030c']),'#ffbd49',3)
    if(hot)wipe(s,f,z,ivory,sun,'#89020b',8)
    else label(s,f,'#ffdfba','#540010',6)
   },2*k+.5+2*rise,2.48,0))
   for(let i of [-1,1]){flower(i*413,i*304,73*pop((u-(i>0?.32:0))/.38),phase*.5);flower(i*355,i*346,40,phase)}
  });break}
 }
 }
 at(0,-finish*45,page,1,1,0,1-finish)
 if(finish>0){
  const last=k,old=u;k=0;u=0
  // Render first pose at the loop boundary without advancing its reading cursor.
  at(0,(1-finish)*45,()=>roll(),1,1,0,finish);k=last;u=old
 }
}


function burst(x,y,v,R,hue){
 if(v<=0||v>=1)return
 at(x,y,()=>{
 let spread=1-(1-v)**3,fall=v*v*R*.38
 halo(0,0,(1-v)*R*.61,hue,(1-v)**3)
 for(let j=0;j<31;j++){
  let a=j*2.399,d=R*(.52+.48*noise(12+j)),X=cos(a)*d,Y=sin(a)*d
  let z=max(0,spread-.21*(1-v))
  line(X*z,Y*z+fall*.73,X*spread,Y*spread+fall,j%2?hue:ivory,(1-v)*5)
  star(X*spread,Y*spread+fall,10*(1-v),a+v,4,j%2?ivory:hue)
 }
 },1,1,0,1-v**3)
}
function arcText(s,f,h,col){
 if(km){gild(s,f,col);return}
 const letters=Array.from(clean(s)),w=measure(clean(s)).w*f
 let prefix=''
 for(let ch of letters){
  let x=(measure(prefix).w+measure(prefix+ch).w)*f/2-w/2
  prefix+=ch
  if(!ch.trim())continue
  let v=x/max(w/2,1)
  at(x,h*v*v,()=>gild(ch,f,col),1,1,Math.atan(4*h*v/w))
 }
}
function rays(rad,power,n=34){
 at(0,0,()=>{
  for(let j=0;j<n;j++){
   let len=rad*(.84+.14*sin(j*17+phase*5))
   at(0,0,()=>shape([[-6,0],[-15,-len],[19,-len],[6,0]],grad(len,['#fff78500','#ffdd4885','#ffc51e00'],-len/2)),1,1,j*T/n+phase*.5)
  }
  halo(0,0,rad*.77,'#ffab2a',.86)
 },power,power)
}
function dynamic(){
 let count=r.size,group=rows.slice(k*count,k*count+count)
 let A=group[0],B=group[1]||'',C=group[2]||''
 let a=pop(u/.19),b=pop((u-.20)/.21),reveal=smooth(u,.01,.24)
 let read=smooth(u,.14,.82)
 const compact=!B
 function pair(y1,y2,fn){
  if(compact){fn(A,0,0,a);return}
  const L=max(0.6,famLh());if(L!==1){const mid=(y1+y2)/2;y1=mid+(y1-mid)*L;y2=mid+(y2-mid)*L}
  fn(A,0,y1,a);fn(B,1,y2,b)
 }
 function page(){
 switch(m){
 case 0:{
  let unfurl=pop(u/.27)
  if(B)at(0,-98,()=>{
   ribbon(711,169,red,unfurl)
   let f=fit(A,663,105)
   wipe(A,f,smooth(u,.16,.42),ivory,sun,'#6c0014',10)
  },min(unfurl,1.02),1,0,reveal)
  let word=B||A,f=fit(word,840,158),z=compact?a:b
  at(0,(compact?0:106)-90*(1-z),()=>{
   gild(word,f)
   glint(measure(clean(word)).w*f,f*.84,phase/T*5)
   dust(0,60,806,90,u*2,21,'#ffe581')
  },.82+.18*z,z,0,z)
  break}
 case 1:{
  pair(-98,104,(word,i,y)=>{
   let f=fit(word,753,128)
   at(i?39:-37,y,()=>{
    
    words(word,f,(s,j,n,w)=>{
     let vv=(u-.14*i-.16*j/n)/.146,z=pop(vv)
     at(0,(1-z)*(i?88:-92),()=>{
      let base=i?'#006937':'#c50922'
      at(0,11,()=>label(s,f,base,ink,32))
      label(s,f,ivory,base,19,'#fffdf3',29)
      
      let tile=72
      let stripes=c.createLinearGradient(-w/2,-f*.7,w/2,f*.7)
      let n=max(2,Math.round(w/tile))
      for(let h=0;h<n;h++)for(let [v,col] of [[0,ivory],[.38,ivory],[.4,i?'#affdcc':'#ffadaa'],[.53,i?'#affdcc':'#ffadaa'],[.55,ivory],[1,ivory]])stripes.addColorStop((h+v)/n,col)
      label(s,f,stripes,null)
      if(vv>.89){
       twinkle(-w/2,-f*.48,25*(.5+.5*cos(phase*5+j)),phase)
       let q=frac(phase/T*5+j*.3)
       star(w*(q-.5),f*.52,20*sin(PI*q),q*PI)
      }
     },z,z,(1-z)*(j%2?-.36:.36),z)
    })
   },1,1,-.065)
  });break}
 case 2:{
  rays(514,.45+.47*reveal+.07*sin(phase*5))
  dust(0,200,820,-469,u,32,'#ffeb88')
  if(B)at(0,-136,()=>arcText(A,fit(A,741,113),63,['#fff','#fff7bb','#ffef99']),a)
  let s=B||A,f=fit(s,866,155),z=compact?a:b
  at(0,compact?0:74,()=>{
   gild(s,f,['#fffde1','#fff661','#ffb000','#fff69c','#ffca00'],'#a0000b','#ffffcf',14)
   glint(measure(clean(s)).w*f,f*.98,phase/T*4,43)
   at(0,f*.72,()=>{
    shape([[-321,0],[-30,-6],[0,-19],[30,-6],[321,0],[30,7],[0,19],[-30,7]],grad(37))
    gem(0,0,15,'#e30b22',true)
   },z,1)
  },z,z)
  break}
 case 3:{
  let h=compact?282:476
  at(0,0,()=>{
   plaque(891,h,75,green)
   for(let side of [-1,1])bulbs(744,side*(h/2-39),18,frac(phase/T*7*side),0)
   pair(-93,92,(s,i,y,z)=>{
    let f=fit(s,721,109)
    at(0,y,()=>{
     box(774,161,22,grad(160,i?red:['#102d26','#081715']),'#ffda80',4)
     wipe(s,f,smooth(u,.12+i*.26,.39+i*.26),ivory,sun,'#2d040d',9)
     if(z<.98)line(-368,0,368,0,'#ffefc5',4)
    },1,z,0,z)
   })
   for(let i of [-1,1])for(let j of [-1,1])gem(i*411,j*(h/2-60),15,'#e5021c',true)
  },.95+.05*a,.77+.23*a,0,reveal)
  break}
 case 4:{
  let H=compact?159:256
  at(0,0,()=>{
   c.beginPath()
   for(let j=0;j<240;j++){
    let v=T*j/240,z=1+.043*cos(12*v)
    c.lineTo(424*z*cos(v),H*z*sin(v))
   }
   c.closePath();path(grad(H*2,blue),'#ffdf8d',8)
   for(let j=0;j<66;j++){
    let v=T*j/66-PI/2,z=1+.039*cos(12*v),on=abs(j-33)/33
    if(u<on*.23)continue
    gem(421*z*cos(v),H*z*sin(v),10,'#acd4ff',abs(j-66*frac(phase/T*3))<1.3)
   }
   for(let i of [-1,1]){
    let angle=PI*2*frac(phase/T*3)*i
    twinkle(421*cos(angle),H*sin(angle),26,phase)
   }
   pair(-77,73,(s,i,y,z)=>{
    let f=fit(s,680,i?120:103)
    at(0,y,()=>{
     clip(-370*z,-135,740*z,270,()=>label(s,f,i?grad(f):ivory,'#091642',11))
    },1,1,0,z)
   })
   for(let j=-2;j<=2;j++){
    let x=j*67,y=-H-57+abs(j)*15
    star(x,y,(j===0?43:25)*(.87+.13*cos(j+phase*6)),0,5,'#ffe971')
   }
  },.87+.13*a,.65+.35*a,0,reveal)
  break}
 case 5:{
  let beam=smooth(u,.04,.26)
  at(0,-73,()=>{
   let y=-369+518*reveal
   halo(0,-159,290,'#ffbe36',.35+.28*sin(phase*4))
   clip(-153,-381,306,max(1,y+381),()=>cross(0,-131,4.72))
   halo(0,-182,100,'#fff48c',.92)
   for(let side of [-1,1]){
    let x=side*401*beam
    line(0,-182,x,-182,horizon(850,['#ffcb2300','#fff9bd','#ffcb2300']),6)
    twinkle(x,-182,32*(1-beam)+10,phase)
   }
  })
  pair(-26,144,(s,i,y,z)=>{
   let f=fit(s,832,116),w=measure(clean(s)).w*f
   at(0,y,()=>{
    clip(-(w+48)*z/2,-143,(w+48)*z,286,()=>gild(s,f,i?gold:['white','#fff9d4','#ffe290'],'#87100a'))
    for(let side of [-1,1])twinkle(side*w*z/2,0,44*sin(PI*sat(z)),phase)
   },1,1,0,z)
  })
  dust(0,270,870,-524,u,24)
  break}
 case 6:{
  pair(-101,101,(s,i,y,z)=>{
   let sign=i?1:-1,f=fit(s,618,94),w=max(426,measure(clean(s)).w*f+123)
   let pulse=smooth(u,i?.42:.07,i?.57:.18)*(1-smooth(u,i?.86:.37,i?.99:.52))
   at(sign*(51+106*(1-z)),y+(i?1:-1)*72*(1-z),()=>{
    plaque(w,168,43,i?purple:cream)
    let x=sign*(w/2-26)
    at(x,0,()=>{box(54,143,25,grad(140),ivory,2);gem(0,0,22,i?'#e4255b':'#7734bc',pulse>.36)})
    at(-sign*20,0,()=>wipe(s,f,smooth(u,i?.4:.04,i?.8:.37),i?ivory:'#2e0a43',i?sun:'#cf0029',i?'#370433':null,10))
    glint(w-64,147,read,33*pulse)
   },(.94+.06*pulse)*(.56+.44*z),1,0,z)
  });break}
 case 7:{
  let pull=smooth(u,.08,.39),stamp=pop((u-.37)/.18)
  at(0,0,()=>{
   shape([[-380,15],[0,-266],[380,15],[380,283],[-380,283]],grad(530,red),'#ffd461',6)
   clip(-416,-402,832,665,()=>at(0,91-pull*218,()=>{
    plaque(693,415,26,cream)
    for(let x of [-1,1])for(let y of [-1,1])at(x*287,y*154,()=>{
     box(51,51,2,null,'#c45513',5);box(29,29,2,null,'#d78b30',3)
    })
    pair(-81,65,(s,i,y,z)=>at(0,y,()=>label(s,fit(s,587,97),i?'#a80415':'#70200c',null),1,1,0,z))
   }))
   for(let sign of [-1,1])shape([[sign*380,11],[0,156],[sign*380,282]],grad(270,red,150),'#ffd478',5)
   shape([[-380,282],[0,97],[380,282]],grad(182,red,187),'#ffcb4d',5)
   at(0,139,()=>{circle(0,0,76,grad(146),'#fff4ae',4);circle(0,0,66,'#bb0014');flower(0,0,62,phase*.5);twinkle(40,-51,23,phase)},stamp)
   glint(661,636,phase/T*4)
  },a,a,-.018, a)
  break}
 case 8:{
  for(let side of [-1,1]){
   let v=smooth(u,.03,.36)
   let x=side*361*v,y=180-357*v*v
   c.beginPath();c.moveTo(0,180);c.quadraticCurveTo(x/2,180,x,y);path(null,'#ffb423',7)
   twinkle(x,y,32,phase)
   burst(side*328,-206,(u-(side===1?.41:.33))/.51,169,side===1?'#ff4a61':'#ffe547')
  }
  pair(-86,70,(s,i,y,z)=>{
   let f=fit(s,826,i?123:95)
   at(0,y,()=>{gild(s,f,i?gold:['#fffbe2','#fffffd','#ffdfae'],'#b2000b','#fff9a9');glint(771,f,phase/T*4+i*.36)},z,z)
  })
  dust(0,175,754,131,u*2,27,'#ffd057')
  break}
 case 9:{
  let rise=group.length===3?165:group.length===2?83:0
  group.forEach((s,j)=>{
   let z=pop((u-j*.15)/.194),w=[560,709,866][j],f=fit(s,w-75,94),y=j*167-rise
   at(0,y+39*(1-z),()=>{
    plaque(w,142,30,j===1?red:green);snow(w-21,-62,j)
    wipe(s,f,smooth(u,.05+j*.19,.28+j*.19),ivory,sun,'#260721',9)
    glint(w-38,140,phase/T*4+j*.31)
   },min(z,1.04),z,0,z)
  })
  let z=pop((u-.14*group.length)/.165)
  at(0,-rise-144,()=>{
   halo(0,0,111,'#ffba1e',.87);star(0,0,72,0,5,'#fff8a6');star(0,0,60,0,5,grad(120));twinkle(-21,-21,29,phase)
  },z,z)
  if(z>0)dust(0,-rise-140,844,rise*2+218,u*1.4,27)
  break}
 }
 }
 // End each verse with a short, soft retreat before the new stanza enters.
 let end=smooth(u,.913,1)
 at(0,1053-end*79,page,1-.055*end,1-.055*end,0,1-end)
}
function buildFamilyPages(effCues, count, isRoll, hasAnswer){
 const pages=[];
 const step=Math.max(1,count||1);
 for(let i=0;i<effCues.length;i+=step){
  const chunk=effCues.slice(i,i+step);
  const start=Number(chunk[0].start)||0;
  const end=Math.max(start+0.18,Number(chunk[chunk.length-1].end)||start+1);
  pages.push({start,end,lines:chunk.map(x=>String(x.text||'').trim()).filter(Boolean)});
 }
 return pages;
}
function draw(canvas,recipe,seconds,ov,effCues){
 fv=ov||{lh:1};r=recipe;m=r.mode;km=r.language==='km';
 const size=Math.max(1,Number(r.size)||1);
 c=canvas.getContext('2d');
 c.save();
 try{
  c.setTransform(canvas.width/1080,0,0,canvas.height/1920,0,0);
  c.clearRect(0,0,1080,1920);
  if(effCues&&effCues.length){
   const isRoll=r.g==='R';
   const pages=buildFamilyPages(effCues,size,isRoll,Boolean(r.answer));
   if(!pages.length)return;
   const firstStart=pages[0].start,lastEnd=pages[pages.length-1].end;
   let globalAlpha=1;
   if(seconds<firstStart-0.35||seconds>lastEnd+0.45)return;
   if(seconds<firstStart)globalAlpha=smooth(seconds,firstStart-0.35,firstStart);
   else if(seconds>lastEnd)globalAlpha=1-smooth(seconds,lastEnd,lastEnd+0.45);
   if(globalAlpha<=0.01)return;
   let curIdx=pages.length-1;
   for(let i=0;i<pages.length;i++){
    if(seconds<pages[i].end){curIdx=i;break;}
    if(i<pages.length-1&&seconds<pages[i+1].start){curIdx=i;break;}
   }
   const cur=pages[curIdx];
   const next=pages[curIdx+1]||null;
   const gapAfter=next?Math.max(0,next.start-cur.end):99;
   const isSilentGap=!isRoll&&gapAfter>0.40&&seconds>cur.end;
   if(isSilentGap){
    const fadeOut=1-smooth(seconds,cur.end,cur.end+0.24);
    if(fadeOut<=0.01)return;
    globalAlpha*=fadeOut;
   }
   const durSpan=Math.max(0.22,cur.end-cur.start);
   const rawU=sat((seconds-cur.start)/durSpan);
   t=seconds;
   phase=t*T/Math.max(4,Number(r.duration)||12);
   c.globalAlpha*=globalAlpha;
   c.translate(516,0);
   c.lineCap=c.lineJoin='round';c.textAlign='center';c.textBaseline='alphabetic';
   if(isRoll){
    rows=pages.flatMap(p=>p.lines);
    if(r.answer){
     const ansLine=(r.lines&&r.lines.length)?r.lines[r.lines.length-1]:'Bình an nhé!';
     r={...r,lines:[...rows,ansLine]};
    }
    N=pages.length;k=curIdx;u=rawU;
    roll();
   }else{
    rows=pages.flatMap(p=>{
     if(p.lines.length===size)return p.lines;
     const padded=p.lines.slice();
     while(padded.length<size)padded.push('');
     return padded;
    });
    N=pages.length;k=curIdx;
    const prevPage=curIdx>0?pages[curIdx-1]:null;
    const gapBefore=prevPage?Math.max(0,cur.start-prevPage.end):99;
    if(gapBefore<=0.18&&prevPage){
     u=0.077+0.923*rawU;
     dynamic();
     if(next&&next.start-cur.end<=0.18&&rawU>0.91){
      k=curIdx+1;u=0.077*(rawU-0.91)/0.09;dynamic();
     }
    }else{
     u=rawU;
     dynamic();
    }
   }
   return;
  }
  const dur=max(1,Number(r.duration)||12);
  t=frac(seconds/dur)*dur;
  phase=t*T/dur;rows=r.answer?r.lines.slice(0,-1):r.lines;
  const spans=Array.isArray(r.spans)&&r.spans.length?r.spans:[dur];
  N=spans.length;k=0;let time=t;
  while(k<N-1&&time>=spans[k])time-=spans[k++];
  u=time/max(0.1,spans[k]);
  c.translate(516,0);
  c.lineCap=c.lineJoin='round';c.textAlign='center';c.textBaseline='alphabetic';
  if(r.g==='R')roll();
  else{
   const v=u;
   u=.077+.923*v;
   dynamic();
   if(v>.91){k=(k+1)%N;u=.077*(v-.91)/.09;dynamic();}
  }
 }finally{c.restore();}
}
return {draw};
})();

function isFamilyType(style){const v=style?.noel_vi||style?.noel_km;return Boolean(style&&(style.sub_engine==='noel-family'||(v&&v.series==='family20')))}
function isNoelType(style){return Boolean(style&&(style.sub_engine==='noel-type'||style.sub_engine==='noel-family'||style.noel_vi||style.noel_km))}
function getNoelCfg(style,lang){return lang==='km'?(style.noel_km||style.noel_vi):(style.noel_vi||style.noel_km)}
function resolveNoelFontSpec(style,lang,adj){
 const cfg=getNoelCfg(style,lang)||{}
 const req=adj&&adj.font?adj.font:(cfg.font||null)
 return resolveFontSpec(req,lang)
}

function prepare(style,lang,adj={}){
 lang=lang==='km'?'km':'vi'
 const id=style?.selection,key=id?.[0]
 if(style?.png)return cached(id,async()=>stills.set(id,await image(style.png.split('/').pop())))
 if(isNoelType(style)){
  const nSpec=resolveNoelFontSpec(style,lang,adj)
  const fKey=nSpec.isDefault?lang:'font:'+nSpec.family
  return Promise.all([
   cached('noel',()=>Promise.resolve()),
   cached(fKey,()=>nSpec.isDefault?loadFont(lang):loadFontSpec(nSpec))
  ])
 }
 const defFam=fontName(lang),hasCustomFont=Boolean(adj?.font&&String(adj.font).trim()),spec=resolveFontSpec(adj?.font,lang)
 const engineKey=key==='B'?'ring':key==='C'?'ten':'carol'
 const tasks=[
  cached(lang,()=>loadFont(lang)),
  cached(engineKey,key==='B'?Ring.prepare:key==='C'?Ten.prepare:Carol.prepare)
 ]
 if(hasCustomFont&&spec.family!==defFam){
  tasks.push(cached('font:'+spec.family,()=>loadFontSpec(spec)))
 }else if(key==='C'&&!hasCustomFont){
  const tenSpecs=resolveTenStyleFontSpecs(Number(id.slice(1))-1,lang)
  for(const ts of tenSpecs){
   if(!ts.isDefault&&ts.family!==defFam)tasks.push(cached('font:'+ts.family,()=>loadFontSpec(ts)))
  }
 }
 return Promise.all(tasks)
}
function fill(a){
 if(a.words?.length)return a
 const raw=String(a.text||' ')
 const isKm=language==='km'||/[\u1780-\u17FF\u19E0-\u19FF]/.test(raw)
 const words=adventSplitWords(raw,isKm)
 if(!words.length)words.push(' ')
 const dt=(a.end-a.start)/words.length
 return {...a,text:raw,words:words.map((word,i)=>({word,start:a.start+i*dt,end:a.start+(i+1)*dt}))}
}
function buildTextCues(text,dur){
 const lines=String(text||'').split(/\r?\n/).map(s=>s.trim()).filter(Boolean)
 if(!lines.length)return null
 if(lines.length===1)return [{start:0.16,end:Math.max(1.2,dur-0.25),text:lines[0],_timeUnit:'sec'}]
 const usable=Math.max(1.2,dur-0.45),step=usable/lines.length
 return lines.map((ln,idx)=>({start:0.2+idx*step,end:0.2+(idx+1)*step-0.04,text:ln,_timeUnit:'sec'}))
}
const normCueCache=new WeakMap()
const SENTENCE_END_RE=/[.!?…;:។៕៚]["'”»)\]]*$/
const CLAUSE_BREAK_RE=/[,、ៗ]["'”»)\]]*$/
function getAdventChunkProfile(style,isKm){
 if(isNoelType(style)){
  const cfg=getNoelCfg(style,isKm?'km':'vi')||{}
  const sel=String(style?.selection||'')
  const g=cfg.g||(sel.startsWith('R')?'R':'D')
  if(isFamilyType(style)){
   if(g==='R')return isKm?{key:'fam_r_km',minW:2,targetW:3,maxW:4}:{key:'fam_r_vi',minW:2,targetW:3.5,maxW:5}
   return isKm?{key:'fam_d_km',minW:2,targetW:2.5,maxW:4}:{key:'fam_d_vi',minW:2,targetW:3,maxW:4}
  }
  if(g==='R')return isKm?{key:'scroll_km',minW:3,targetW:4,maxW:5}:{key:'scroll_vi',minW:3,targetW:5,maxW:7}
  return isKm?{key:'lit_km',minW:4,targetW:5,maxW:6}:{key:'lit_vi',minW:4,targetW:6,maxW:8}
 }
 const sel=String(style?.selection||'')
 if(sel==='D05'||sel==='C05'){
  return isKm?{key:'acc3_km',minW:2,targetW:3,maxW:3}:{key:'acc3_vi',minW:2,targetW:3,maxW:4}
 }
 if(sel==='D14'){
  return isKm?{key:'lit_km',minW:4,targetW:5,maxW:6}:{key:'lit_vi',minW:4,targetW:6,maxW:8}
 }
 if(sel.startsWith('R')||sel==='B03'||sel==='B04'||sel==='C02'||sel==='C06'||sel==='C08'){
  return isKm?{key:'scroll_km',minW:3,targetW:4,maxW:5}:{key:'scroll_vi',minW:3,targetW:5,maxW:7}
 }
 return isKm?{key:'plate_km',minW:2,targetW:3.5,maxW:5}:{key:'plate_vi',minW:2,targetW:3.5,maxW:5}
}
function splitRunBalanced(run,{minW,targetW,maxW}){
 const n=run.length
 if(n<=maxW)return [run]
 let groups=Math.max(Math.ceil(n/maxW),Math.round(n/targetW))
 while(groups>1&&Math.floor(n/groups)<minW)groups--
 if(groups===1&&n>maxW)groups=Math.min(2,Math.floor(n/Math.min(minW,2))||1)
 const out=[]
 let cur=0
 for(let g=0;g<groups;g++){
  const rem=n-cur,groupsLeft=groups-g
  if(groupsLeft<=1){out.push(run.slice(cur));break}
  const ideal=Math.ceil(rem/groupsLeft)
  let size=ideal,bestDelta=99
  for(let cand=Math.max(minW,ideal-1);cand<=Math.min(maxW,ideal+1);cand++){
   if(cur+cand>=n)continue
   const tok=run[cur+cand-1]
   if(tok.nlBreak||CLAUSE_BREAK_RE.test(tok.word.trim())){
    const remAfter=rem-cand
    if(remAfter>=(groupsLeft-1)*minW&&remAfter<=(groupsLeft-1)*maxW){
     const delta=Math.abs(cand-ideal)
     if(delta<bestDelta){bestDelta=delta;size=cand}
    }
   }
  }
  out.push(run.slice(cur,cur+size))
  cur+=size
 }
 return out
}
function normalizeAdventCues(rawCues,{lang='vi',style=null}={}){
 if(!Array.isArray(rawCues)||!rawCues.length)return []
 const isKm=lang==='km'||(!lang&&rawCues.some(c=>/[\u1780-\u17FF\u19E0-\u19FF]/.test(String(c?.text||''))))
 const prof=getAdventChunkProfile(style,isKm)
 const cacheKey=(isKm?'km':'vi')+'|'+prof.key+'|'+rawCues.length
 let perInput=normCueCache.get(rawCues)
 if(!perInput){perInput=new Map();normCueCache.set(rawCues,perInput)}
 const cachedVal=perInput.get(cacheKey)
 if(cachedVal)return cachedVal

 const atoms=[]
 for(const cue of rawCues){
  if(!cue)continue
  const cStart=Number(cue.start),cEnd=Number(cue.end)
  const safeStart=Number.isFinite(cStart)?cStart:0
  const safeEnd=Number.isFinite(cEnd)?Math.max(safeStart+0.04,cEnd):safeStart+0.5
  const rawText=String(cue.text??'').trim()
  const cueAtoms=[]
  if(Array.isArray(cue.words)&&cue.words.length>0){
   if(cue.words.length===1){
    const w0=cue.words[0],wStr=String(w0?.word??'').trim()
    if(!wStr)continue
    const ws=Number.isFinite(Number(w0.start))?Number(w0.start):safeStart
    const we=Number.isFinite(Number(w0.end))?Math.max(ws+0.02,Number(w0.end)):safeEnd
    const sub=adventSplitWords(wStr,isKm||/[\u1780-\u17FF\u19E0-\u19FF]/.test(wStr))
    if(sub.length>1){
     const weights=sub.map(t=>{const cl=t.replace(/\s+$/,'');return Math.max(1,adventSplitGraphemes(cl,isKm).length)+(SENTENCE_END_RE.test(cl)?0.4:CLAUSE_BREAK_RE.test(cl)?0.2:0)})
     const tot=weights.reduce((a,b)=>a+b,0)||1,span=we-ws
     let acc=0
     for(let si=0;si<sub.length;si++){
      const t0=ws+(acc/tot)*span;acc+=weights[si];const t1=ws+(acc/tot)*span
      cueAtoms.push({word:sub[si],start:t0,end:Math.max(t0+0.02,t1),nlBreak:false})
     }
    }else{
     cueAtoms.push({word:String(w0.word??wStr),start:ws,end:we,nlBreak:false})
    }
   }else{
    for(const w of cue.words){
     const wStr=String(w?.word??'')
     if(!wStr.trim())continue
     const ws=Number.isFinite(Number(w.start))?Number(w.start):safeStart
     const we=Number.isFinite(Number(w.end))?Math.max(ws+0.02,Number(w.end)):safeEnd
     if(!isKm&&/\s/.test(wStr.trim())){
      const sub=adventSplitWords(wStr,false)
      const weights=sub.map(t=>Math.max(1,adventSplitGraphemes(t,false).length))
      const tot=weights.reduce((a,b)=>a+b,0)||1,span=we-ws
      let acc=0
      for(let si=0;si<sub.length;si++){
       const t0=ws+(acc/tot)*span;acc+=weights[si];const t1=ws+(acc/tot)*span
       cueAtoms.push({word:sub[si],start:t0,end:Math.max(t0+0.02,t1),nlBreak:false})
      }
     }else{
      cueAtoms.push({word:wStr,start:ws,end:we,nlBreak:false})
     }
    }
   }
  }else{
   if(!rawText)continue
   const lines=rawText.split(/\r?\n/).map(s=>s.trim()).filter(Boolean)
   const lineToks=[]
   for(let li=0;li<lines.length;li++){
    const lineIsKm=isKm||/[\u1780-\u17FF\u19E0-\u19FF]/.test(lines[li])
    const toks=adventSplitWords(lines[li],lineIsKm)
    for(let ti=0;ti<toks.length;ti++){
     lineToks.push({word:toks[ti],nlBreak:li<lines.length-1&&ti===toks.length-1})
    }
   }
   if(!lineToks.length)continue
   const weights=lineToks.map(t=>{const cl=t.word.replace(/\s+$/,'');return Math.max(1,adventSplitGraphemes(cl,isKm).length)+(SENTENCE_END_RE.test(cl)?0.4:CLAUSE_BREAK_RE.test(cl)?0.2:0)})
   const tot=weights.reduce((a,b)=>a+b,0)||1,span=safeEnd-safeStart
   let acc=0
   for(let ti=0;ti<lineToks.length;ti++){
    const t0=safeStart+(acc/tot)*span;acc+=weights[ti];const t1=safeStart+(acc/tot)*span
    cueAtoms.push({word:lineToks[ti].word,start:t0,end:Math.max(t0+0.02,t1),nlBreak:lineToks[ti].nlBreak})
   }
  }
  const cueWC=cueAtoms.length
  for(let ai=0;ai<cueWC;ai++){
   atoms.push({...cueAtoms[ai],cueWC,cueStartBreak:ai===0&&cueWC>=2})
  }
 }

 if(!atoms.length){perInput.set(cacheKey,[]);return []}
 const runs=[]
 let curRun=[]
 for(const tok of atoms){
  if(curRun.length>0){
   const prev=curRun[curRun.length-1]
   if((tok.start-prev.end)>=0.30||SENTENCE_END_RE.test(prev.word.trim())||(tok.cueStartBreak&&prev.cueWC>=2)){
    runs.push(curRun);curRun=[]
   }
  }
  curRun.push(tok)
 }
 if(curRun.length>0)runs.push(curRun)

 const out=[]
 for(const run of runs){
  const groups=splitRunBalanced(run,prof)
  for(const grp of groups){
   const text=adventJoinTokens(grp.map(w=>w.word),isKm).trim()
   if(!text)continue
   const start=grp[0].start
   const end=Math.max(start+0.05,grp[grp.length-1].end)
   out.push({text,start,end,_timeUnit:'sec',words:grp.map(w=>({word:w.word,start:w.start,end:w.end}))})
  }
 }
 perInput.set(cacheKey,out)
 return out
}
const buffers=new WeakMap()
function draw(canvas,style,t,lang,adj={},input){
 if(!canvas||canvas.width<=0||canvas.height<=0)return
 lang=lang==='km'?'km':'vi';adj=adj||{}
 const isNoel=isNoelType(style)
 const ov=parseAdj(adj,lang,style)
 const nSpec=isNoel?resolveNoelFontSpec(style,lang,adj):ov.fontSpec
 const activeFam=nSpec.family
 let id=style.selection,key=id[0],i=Number(id.slice(1))-1
 let job=style.png?id:isNoel?'noel':key==='B'?'ring':key==='C'?'ten':'carol'
 let defFam=fontName(lang),needCustom=!style.png&&!nSpec.isDefault&&activeFam!==defFam,customKey='font:'+activeFam
 let tenFontsOk=true
 if(key==='C'&&!ov.hasCustomFont&&!style.png){
  const tenSpecs=resolveTenStyleFontSpecs(i,lang)
  tenFontsOk=tenSpecs.every(ts=>ts.isDefault||ts.family===defFam?ready.has(lang):ready.has('font:'+ts.family))
 }
 const fontReady=isNoel?(nSpec.isDefault?ready.has(lang):ready.has(customKey)):(ready.has(lang)&&(!needCustom||ready.has(customKey))&&tenFontsOk)
 if(!ready.has(job)||(!style.png&&!fontReady)){
  const stamp=canvas._adventStamp=id+'|'+activeFam
  canvas._adventLatest={style,t,lang,adj,input}
  if(canvas._adventJob!==stamp){
   canvas._adventJob=stamp
   prepare(style,lang,adj).then(()=>{
    if(canvas._adventJob===stamp)canvas._adventJob=null
    if(!host&&typeof global.dispatchEvent==='function'&&typeof CustomEvent==='function'){
     try{global.dispatchEvent(new CustomEvent('vn-advent-ready',{detail:{id,activeFam}}))}catch{}
    }
    const latest=canvas._adventLatest
    if(latest&&canvas._adventStamp===stamp&&canvas.isConnected!==false&&canvas.width>0&&canvas.height>0)draw(canvas,latest.style,latest.t,latest.lang,latest.adj,latest.input)
   }).catch(e=>{if(canvas._adventJob===stamp)canvas._adventJob=null;console.error(e)})
  }
  const spritesReady=isNoel||ready.has(job)
  if(host||style.png||!spritesReady){
   let ctx=canvas.getContext('2d')
   ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height);ctx.restore()
   return
  }
 }
 canvas._adventStamp=id+'|'+activeFam
 language=lang;currentFont=activeFam;currentAdj=ov;custom=null
 let w=canvas.width,h=canvas.height,ctx=canvas.getContext('2d')
 ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,w,h);ctx.restore()
 let target=buffers.get(canvas)
 if(!target||target.width!==w||target.height!==h){target=create(w,h);buffers.set(canvas,target)}
 if(isNoel){
  const baseCfg=getNoelCfg(style,lang)||{}
  const effCues=input?.length?normalizeAdventCues(input,{lang,style}):null
  if(effCues?.length&&(t<effCues[0].start-.38||t>effCues.at(-1).end+.48))return
  let effInput=input?.length?input:null
  if(!effInput&&ov.text&&!style.png)effInput=buildTextCues(ov.text,Number(baseCfg.duration)||12)
  const normFamCues=effInput?.length?normalizeAdventCues(effInput,{lang,style}):null
  if(normFamCues?.length&&(t<normFamCues[0].start-.38||t>normFamCues.at(-1).end+.48))return
  const engineObj=isFamilyType(style)?FamilyType:NoelType
  engineObj.draw(target,{...baseCfg,language:lang,font:activeFam},t,ov,normFamCues)
  ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.translate(w*(.5+ov.dx/100),h*(.5+ov.dy/100));ctx.scale(ov.scale,ov.scale);ctx.drawImage(target,-w/2,-h/2);ctx.restore()
  return
 }
 let effInput=input?.length?input:null,wrapTextLoop=false
 if(!effInput&&ov.text&&!style.png){
  const dur=key==='C'?tracks[i].previewSec:8
  effInput=buildTextCues(ov.text,dur)
  wrapTextLoop=true
  t=((t%dur)+dur)%dur
 }
 const normInput=effInput?.length?normalizeAdventCues(effInput,{lang,style}):null
 if(!wrapTextLoop&&normInput?.length&&(t<normInput[0].start-.38||t>normInput.at(-1).end+.48))return
 if(style.png){
  let pic=stills.get(id),scale=Math.min(.84*w/pic.width,.85*h/pic.height)
  let g=target.getContext('2d');g.clearRect(0,0,w,h);g.drawImage(pic,(w-pic.width*scale)/2,(h-pic.height*scale)/2,pic.width*scale,pic.height*scale)
 }else {
  if(normInput?.length){
   custom=normInput
   if(key==='B')Ring.draw(target,t,i,lang,0,true,ov,normInput)
   else if(key==='C'){
    tracks[i].segments=normInput
    Ten.render(target,i,t,5,ov,true)
   }else Carol.render(target,t,{lang,sub:Carol.subAt(key==='D'?0:1,i),edge:-1,fx:-1,background:false,adj:ov,cues:normInput,realTime:true})
  }else{
   if(key==='B')Ring.draw(target,t,i,lang,0,true,ov)
   else if(key==='C'){
    tracks[i].segments=tracks[i][lang].map(fill)
    Ten.render(target,i,t,5,ov)
   }else Carol.render(target,t,{lang,sub:Carol.subAt(key==='D'?0:1,i),edge:-1,fx:-1,background:false,adj:ov})
  }
 }
 ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.translate(w*(.5+ov.dx/100),h*(.5+ov.dy/100));ctx.scale(ov.scale,ov.scale);ctx.drawImage(target,-w/2,-h/2);ctx.restore()
}
function prewarmCore(lang='vi'){
 lang=lang==='km'?'km':'vi'
 return Promise.all([
  cached(lang,()=>loadFont(lang)),
  cached('noel',()=>Promise.resolve()),
  cached('carol',Carol.prepare),
  cached('ten',Ten.prepare)
 ]).catch(()=>{})
}
global.Advent={draw,prepare,prewarmCore,normalizeAdventCues}
})(globalThis)
