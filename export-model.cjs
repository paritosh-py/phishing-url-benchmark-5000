const fs=require('fs');
const bytes=fs.readFileSync('model.joblib');
let i=bytes.indexOf(Buffer.from([123,76,0,0,0,0,0,0,0,6,...Buffer.from('Config')]));
function char(){return String.fromCharCode(bytes[i++]);}
function str(){const n=value(char());const s=bytes.toString('utf8',i,i+n);i+=n;return s;}
function value(t){
 if(t==='L'){let n=Number(bytes.readBigInt64BE(i));i+=8;return n;}
 if(t==='l'){let n=bytes.readInt32BE(i);i+=4;return n;}
 if(t==='i')return bytes.readInt8(i++);
 if(t==='U')return bytes[i++];
 if(t==='I'){let n=bytes.readInt16BE(i);i+=2;return n;}
 if(t==='d'){let n=bytes.readFloatBE(i);i+=4;return n;}
 if(t==='S')return str();
 if(t==='{'){let o={};while(bytes[i]!==125){let k=str();o[k]=value(char());}i++;return o;}
 if(t==='['){let a=[],fixed;if(bytes[i]===36){i++;fixed=char();}if(bytes[i]===35){i++;let n=value(char());for(let j=0;j<n;j++)a.push(value(fixed||char()));}else{while(bytes[i]!==93)a.push(value(char()));i++;}return a;}
 if(t==='T'||t==='F')return t==='T';
 throw Error('Unsupported '+t+' at '+i);
}
const model=value(char()).Model.learner;
console.log(model.learner_model_param,model.gradient_booster.model.trees.length);
fs.writeFileSync('docs/model.json',JSON.stringify({base:Number(model.learner_model_param.base_score.replace(/[\[\]]/g,'')),trees:model.gradient_booster.model.trees.map(t=>({left:t.left_children,right:t.right_children,feature:t.split_indices,cut:t.split_conditions}))}));
