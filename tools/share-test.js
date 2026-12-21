/* node tools/share-test.js : the Share screen's link is the clean card address, caption is text, link is the separate url */
var S=require('../assets/ct-binder-share.js'),a=require('assert');
var d=S.shareData('https://claimtract.com/','cedric-moore','  Hi there ');
a.strictEqual(d.url,'https://claimtract.com/cedric-moore/card/');a.strictEqual(d.text,'Hi there');a.ok(!/[?#]/.test(d.url));
a.strictEqual(S.shareData('https://claimtract.com','cedric-moore','').text,undefined);
a.strictEqual(S.shareData('https://claimtract.com','bad slug!','x'),null);
var got;S.share({share:function(x){got=x;return Promise.resolve()}},{origin:'https://claimtract.com'},'cedric-moore','Look').done.then(function(r){a.strictEqual(r,'sheet');a.deepStrictEqual(got,{url:'https://claimtract.com/cedric-moore/card/',text:'Look'});console.log('share test ok')});
var n=S.shareData('https://claimtract.com','cedric-moore','Hi','mIKE9');a.strictEqual(n.url,'https://claimtract.com/cedric-moore/card/?nm=Mike');a.strictEqual(S.shareData('https://claimtract.com','cedric-moore','',' ').url,'https://claimtract.com/cedric-moore/card/');console.log('name test ok');
