import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import CatalogLoader from './catalog-loader';
export default function Page(){const html=readFileSync(join(process.cwd(),'content/catalog.html'),'utf8');return <><div dangerouslySetInnerHTML={{__html:html}}/><CatalogLoader/><nav className="platform-links"><a href="/student">Student workspace</a> · <a href="/courses">Courses</a></nav><a href="/admin" style={{position:'fixed',bottom:12,right:12,zIndex:9999,background:'#172554',color:'white',padding:10,borderRadius:8}}>Admin</a></>}
