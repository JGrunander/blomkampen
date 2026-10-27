import json, pathlib, tempfile, unittest
from split_catalog import split, assemble
class TestSplit(unittest.TestCase):
 def test_roundtrip_and_corruption(self):
  with tempfile.TemporaryDirectory() as d:
   root=pathlib.Path(d); src=root/'bank.json'; bank={'revision':3,'categories':[{'label':'blå'}],'entries':[{'entryId':str(i),'status':'draft' if i%2 else 'published','hint':'åäö'} for i in range(7)]}
   src.write_text(json.dumps(bank,ensure_ascii=False),encoding='utf8'); original=src.read_bytes()
   m=split(src,root/'parts',3); self.assertEqual([p['count'] for p in m['parts']],[3,3,1]); self.assertEqual(assemble(root/'parts'),bank); self.assertEqual(src.read_bytes(),original)
   with self.assertRaises(FileExistsError): split(src,root/'parts')
   p=root/'parts'/m['parts'][0]['name']; p.write_text('[]')
   with self.assertRaisesRegex(ValueError,'checksum'): assemble(root/'parts')
if __name__=='__main__': unittest.main()
