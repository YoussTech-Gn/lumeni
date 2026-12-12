import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import * as web from "../rules/web.mjs";
import * as next from "../rules/nextjs.mjs";
import * as rn from "../rules/rn.mjs";
const parser = await import("@babel/parser").catch((e) => { if (e.code === "ERR_MODULE_NOT_FOUND") return null; throw e; });
const withParser = (name, fn) => test(name, { skip: parser ? false : "optional @babel/parser is not installed" }, fn);
const parse = (...args) => parser.parse(...args);

const parseJs = (s) => parse(s, { sourceType: "module", plugins: ["jsx", "typescript"] });
const ctx = { stack: "web", rtlCapable: true, locales: [{code:"ar"}], i18nLibs: ["i18next"], files: [], changed: [] };
const check = (mod, id, source, file = "components/Test.jsx", extra = {}) => mod.checkFile({ file, source, ast: /\.(?:css|html?)$/.test(file) ? null : parseJs(source), ctx: { ...ctx, ...extra } }).some((f) => f.ruleId === id);
const cases = [
  [web,"web:icon-only-name","const x=<button><Icon/></button>","const x=<button aria-label='Open'><Icon/></button>"],
  [web,"web:placeholder-as-label","const x=<input placeholder='Name'/>","const x=<input placeholder='Name' aria-label='Name'/>"],
  [web,"web:viewport-zoom-blocked","const x=<meta name='viewport' content='maximum-scale=1'/>","const x=<meta name='viewport' content='width=device-width'/>"],
  [web,"web:physical-css",".x { margin-left: 2px; }",".x { margin-inline-start: 2px; }","a.css"],
  [web,"web:tailwind-physical","const x=<div className='ml-2'/>","const x=<div className='ms-2'/>"],
  [web,"web:arabic-letterspacing","const x=<p className='tracking-wide'>مرحبا</p>","const x=<p>مرحبا</p>"],
  [web,"web:reduced-motion",".x { transition: all 1s; }",".x { color: red; }","a.css"],
  [next,"nextjs:client-page","'use client'; export default function Page() {}","export default function Page() {}","app/page.jsx"],
  [next,"nextjs:raw-img","const x=<img src='a'/>","const x=<div/>","app/page.jsx"],
  [next,"nextjs:image-dimensions","import Image from 'next/image'; const x=<Image src='a'/>","import Image from 'next/image'; const x=<Image src='a' width={1} height={1}/>","app/page.jsx"],
  [next,"nextjs:font-loader","import { Inter } from 'next/font/google'; const f=Inter({});","import { Inter } from 'next/font/google'; const f=Inter({subsets:['arabic']});","app/page.jsx"],
  [next,"nextjs:html-lang-dir","const x=<html/>","const x=<html lang='ar' dir='rtl'/>","app/layout.jsx"],
  [next,"nextjs:form-pending","const x=<form action={submit}><button>Send</button></form>","const x=<form action={submit}><button disabled={pending}>Send</button></form>","app/page.jsx"],
  [rn,"rn:icon-only-label","const x=<Pressable><Icon/></Pressable>","const x=<Pressable accessibilityLabel='Open'><Icon/></Pressable>"],
  [rn,"rn:touchable-opacity","import { TouchableOpacity } from 'react-native'","import { Pressable } from 'react-native'"],
  [rn,"rn:touch-target-hitslop","const x=<Pressable style={{width:24}} />","const x=<Pressable style={{width:24}} hitSlop={10} />"],
  [rn,"rn:physical-style","const styles={marginLeft: 4}","const styles={marginStart: 4}"],
  [rn,"rn:directional-icon","const x=<Icon name='arrow-left'/>","const x=<Icon name='menu'/>"],
  [rn,"rn:scrollview-map","const x=<ScrollView>{items.map(x => x)}</ScrollView>","const x=<FlatList data={items}/>"],
  [rn,"rn:keyboard-avoiding-behavior","const x=<KeyboardAvoidingView/>","const x=<KeyboardAvoidingView behavior='padding'/>"],
  [rn,"rn:textinput-no-keyboard-handling","const x=<TextInput/>","const x=<KeyboardAvoidingView><TextInput/></KeyboardAvoidingView>"],
  [rn,"rn:hardcoded-safe-area","const x={headerShown:false}","const x={headerShown:true}","app/index.jsx"],
  [rn,"rn:font-scaling-disabled","const x=<Text allowFontScaling={false}/>","const x=<Text allowFontScaling={true}/>"],
  [rn,"rn:modal-no-request-close","import { Modal } from 'react-native'; const x=<Modal/>","import { Modal } from 'react-native'; const x=<Modal onRequestClose={close}/>"],
  [rn,"rn:hardcoded-color","const styles={color:'#fff'}","const styles={color:colors.text}"],
  [rn,"rn:alert-success","Alert.alert('Success')","Alert.alert('Delete?')"],
  [rn,"rn:hardcoded-string","const x=<Text>Hello</Text>","const x=<Text>{t('hello')}</Text>"],
  [rn,"rn:force-rtl-no-reload","I18nManager.forceRTL(true)","I18nManager.forceRTL(true); reloadAsync()"],
  [rn,"rn:state-branches","const data=useQuery(); export default function Screen() {}","const data=useQuery(); if (isLoading) show();","app/index.jsx"],
];
for (const [mod,id,bad,good,file] of cases) withParser(`${id}: positive and negative`, () => {
  assert.equal(check(mod,id,bad,file),true,"positive");
  assert.equal(check(mod,id,good,file),false,"negative");
});
test("Next.js segment checks respect ancestor state files and changed paths", (t) => {
  const root=mkdtempSync(join(tmpdir(),"lumeni-segment-"));
  t.after(()=>rmSync(root,{recursive:true,force:true}));
  mkdirSync(join(root,"app","[id]"),{recursive:true});
  const file="app/[id]/page.jsx";
  writeFileSync(join(root,file),"export default async function Page(){ await fetch('/x'); notFound(); }");
  let c={root,files:[file],changed:[]};
  assert.equal(next.checkProject(c).filter(x=>x.ruleId==="nextjs:segment-states").length,2);
  assert.equal(next.checkProject(c).filter(x=>x.ruleId==="nextjs:not-found-dynamic").length,1);
  c={...c,files:[file,"app/loading.jsx","app/error.jsx","app/not-found.jsx"]};
  assert.deepEqual(next.checkProject(c),[]);
  assert.deepEqual(next.checkProject({...c,files:[file],changed:["another.jsx"]}),[]);
});
withParser("web names and labels include nested text and explicit associations", () => {
  assert.equal(check(web,"web:icon-only-name","const x=<button><span>Send</span></button>"),false);
  assert.equal(check(web,"web:placeholder-as-label","const x=<><label htmlFor='name'>Name</label><input id='name' placeholder='Name'/></>"),false);
  assert.equal(check(web,"web:placeholder-as-label","const x=<input id='name' placeholder='Name'/>"),true);
  assert.equal(check(web,"web:icon-only-name","<button><svg></svg></button>","index.html"),true);
  assert.equal(check(web,"web:placeholder-as-label","<label for='other'>Other</label><input placeholder='Name'>","index.html"),true);
  assert.equal(check(web,"web:placeholder-as-label","<label for='name'>Name</label><input id='name' placeholder='Name'>","index.html"),false);
  assert.equal(check(web,"web:physical-css",".x { left: var(--offset); }","a.css"),true);
});
withParser("native state checks require a branch and detect a hardcoded screen inset", () => {
  assert.equal(check(rn,"rn:state-branches","const { error }=useQuery();", "app/index.jsx"),true);
  assert.equal(check(rn,"rn:state-branches","const { error }=useQuery(); if(error) show();", "app/index.jsx"),false);
  assert.equal(check(rn,"rn:hardcoded-safe-area","const x=<View style={{paddingTop:44}}/>", "app/index.jsx"),true);
  assert.equal(check(rn,"rn:icon-only-label","const x=<Pressable><View><Text>{'Open'}</Text></View></Pressable>"),false);
  assert.equal(check(rn,"rn:physical-style","const data={left:12}"),false);
});
withParser("action forms can delegate pending state to a local child", (t) => {
  const root=mkdtempSync(join(tmpdir(),"lumeni-form-"));
  t.after(()=>rmSync(root,{recursive:true,force:true}));
  mkdirSync(join(root,"app"));
  writeFileSync(join(root,"app","Submit.jsx"),"export function Submit(){ const { pending }=useFormStatus(); return <button disabled={pending}/> }");
  assert.equal(check(next,"nextjs:form-pending","import { Submit } from './Submit'; const x=<form action={send}><Submit/></form>","app/page.jsx",{root}),false);
});
