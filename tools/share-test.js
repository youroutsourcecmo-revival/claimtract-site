/* node tools/share-test.js : the Share screen's link is the clean card address, caption is text, link is the separate url */
var S=require('../assets/ct-binder-share.js'),a=require('assert');
var d=S.shareData('https://claimtract.com/','cedric-moore','  Hi there ');
a.strictEqual(d.url,'https://claimtract.com/cedric-moore/card/');a.strictEqual(d.text,'Hi there');a.ok(!/[?#]/.test(d.url));
a.strictEqual(S.shareData('https://claimtract.com','cedric-moore','').text,undefined);
a.strictEqual(S.shareData('https://claimtract.com','bad slug!','x'),null);
var got;S.share({share:function(x){got=x;return Promise.resolve()}},{origin:'https://claimtract.com'},'cedric-moore','Look').done.then(function(r){a.strictEqual(r,'sheet');a.deepStrictEqual(got,{url:'https://claimtract.com/cedric-moore/card/',text:'Look'});console.log('share test ok')});
var n=S.shareData('https://claimtract.com','cedric-moore','Hi','mIKE9');a.strictEqual(n.url,'https://claimtract.com/cedric-moore/card/?nm=Mike');a.strictEqual(S.shareData('https://claimtract.com','cedric-moore','',' ').url,'https://claimtract.com/cedric-moore/card/');console.log('name test ok');
/* short address (Atlas /api/pages/share-link) */
(async function(){var calls=[],ok=function(url){return function(u,o){calls.push([u,JSON.parse(o.body)]);return Promise.resolve({ok:true,json:function(){return Promise.resolve({ok:true,url:url})}})}};
 S.fetchImpl=ok('https://claimtract.com/c/abc123');S.resetShort();var got2;
 await S.share({share:function(x){got2=x;return Promise.resolve()}},{origin:'https://claimtract.com'},'cedric-moore','Hi','maria').done;
 a.deepStrictEqual(got2,{url:'https://claimtract.com/c/abc123',text:'Hi'});a.deepStrictEqual(calls[0],['/api/pages/share-link',{slug:'cedric-moore',name:'Maria'}]);
 await S.share({share:function(x){got2=x;return Promise.resolve()}},{origin:'https://claimtract.com'},'cedric-moore','','Maria').done;a.strictEqual(calls.length,1);/* one call per name */
 S.resetShort();await S.share({share:function(x){got2=x;return Promise.resolve()}},{origin:'https://claimtract.com'},'cedric-moore','','').done;a.strictEqual(calls.length,1);a.strictEqual(got2.url,'https://claimtract.com/cedric-moore/card/');/* blank name: no call */
 S.fetchImpl=ok('http://evil.example/c/x');S.resetShort();await S.share({share:function(x){got2=x;return Promise.resolve()}},{origin:'https://claimtract.com'},'cedric-moore','','Zed').done;a.strictEqual(got2.url,'https://claimtract.com/cedric-moore/card/?nm=Zed');/* bad answer: long address */
 S.fetchImpl=function(){return Promise.resolve({ok:false,status:404})};S.resetShort();await S.share({share:function(x){got2=x;return Promise.resolve()}},{origin:'https://claimtract.com'},'other','','Zed').done;a.strictEqual(got2.url,'https://claimtract.com/other/card/?nm=Zed');
 console.log('short link test ok')})();
