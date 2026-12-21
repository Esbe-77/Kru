// writes the Android icon, small icons and theme
import fs from 'fs';
const w=(p,s)=>{p='android/res/'+p;fs.mkdirSync(p.slice(0,p.lastIndexOf('/')),{recursive:true});fs.writeFileSync(p,'<?xml version="1.0" encoding="utf-8"?>\n'+s+'\n')},ns='xmlns:android="http://schemas.android.com/apk/res/android"';
const vec=(n,size,box,paths)=>w(`drawable/${n}.xml`,`<vector ${ns} android:width="${size}dp" android:height="${size}dp" android:viewportWidth="${box}" android:viewportHeight="${box}">${paths.map(([d,c])=>`<path android:pathData="${d}" android:fillColor="${c}"/>`).join('')}</vector>`);
// a heavy bag, with a blue and a red glove either side
const r=(x,y,w,h,q)=>`M${x+q},${y}h${w-2*q}a${q},${q} 0 0 1 ${q},${q}v${h-2*q}a${q},${q} 0 0 1 -${q},${q}h-${w-2*q}a${q},${q} 0 0 1 -${q},-${q}v-${h-2*q}a${q},${q} 0 0 1 ${q},-${q}z`;
vec('icon_fg',108,108,[[r(52.5,21,3,12,0.5),'#8a95a0'],[r(43,31,22,50,6),'#f2b632'],[r(43,41,22,3,0.5),'#b5821a'],[r(43,66,22,3,0.5),'#b5821a'],[r(25,45,17,14,6),'#3f8cff'],[r(66,50,17,14,6),'#ef4136']]);
vec('icon_mono',108,108,[[r(43,31,22,50,6),'#ffffff'],[r(25,45,15,14,6),'#ffffff'],[r(68,50,15,14,6),'#ffffff']]);
vec('note',24,24,[[r(8,3,8,18,2.5),'#ffffff'],[r(2,8,5,5,2),'#ffffff'],[r(17,10,5,5,2),'#ffffff']]);
vec('pause',24,24,[['M6,5h4v14H6zM14,5h4v14h-4z','#ffffff']]);vec('play',24,24,[['M8,5v14l11,-7z','#ffffff']]);vec('next',24,24,[['M6,18l8.5,-6L6,6zM16,6v12h2V6z','#ffffff']]);vec('prev',24,24,[['M6,6h2v12H6zM9.5,12l8.5,6V6z','#ffffff']]);
w('mipmap-anydpi-v26/icon.xml',`<adaptive-icon ${ns}><background android:drawable="@color/bg"/><foreground android:drawable="@drawable/icon_fg"/><monochrome android:drawable="@drawable/icon_mono"/></adaptive-icon>`);
w('values/values.xml','<resources><color name="bg">#10151b</color><style name="App" parent="@android:style/Theme.Material.NoActionBar"><item name="android:windowBackground">@color/bg</item><item name="android:statusBarColor">@color/bg</item><item name="android:navigationBarColor">#0b0f14</item><item name="android:colorAccent">#f2b632</item></style></resources>');
