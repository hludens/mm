/**
 * ...
 * @author Kobyz
 */
class cMissiesData
{
	
	public function cMissiesData() 
	{
		
	}
	public static var curMiss:Number
	
	public static function returnEnemyMap():Array {
		var a:Array = 
		[
		islMap_1, islMap_1, islMap_1,
		islMap_1, islMap_1, islMap_1,
		islMap_1, islMap_1, islMap_1,
		islMap_1,islMap_1,islMap_1,islMap_1,islMap_1,islMap_1
		]
		return a[curMiss]
		
		}
	public static function returnGamerMap():Array {
			var a:Array = 
		[
		islMap_1, islMap_1, islMap_1,
		islMap_1, islMap_1, islMap_1,
		islMap_1, islMap_1, islMap_1,
		islMap_1,islMap_1,islMap_1,islMap_1,islMap_1,islMap_1
		]
		return a[curMiss]
		}
	public static function returnNameMiss():String 
	{
		var a:Array = [
		"",
		"",
		"",
		""
		]
		return a[curMiss]
		
	}
	
	private static var islMap_1:Array=[
		[0,0,1,1,1,1,0,0,0,0,0,0],
		[0,1,7,9,6,4,1,0,0,0,0,0],
		[0,2,4,4,2,3,6,1,0,1,1,0],
		[0,9,8,5,8,4,8,2,1,1,4,0],
		[0,6,2,4,6,1,6,6,9,5,6,0],
		[0,1,8,2,6,5,4,2,1,1,4,0],
		[0,0,5,4,9,2,4,1,1,1,0,0],
		[0,0,1,7,3,4,0,1,6,4,1,0],
		[0,0,1,9,3,6,0,4,8,3,1,0],
		[0,1,1,8,4,4,0,0,6,1,0,0],
		[0,0,2,4,6,0,0,0,1,0,0,0],
		[0,0,0,1,1,0,0,0,0,0,0,0]
		]
	private static var islMap_2:Array=[
		[0,0,1,1,1,1,0,0,0,0,0,0],
		[0,1,7,9,6,4,1,0,0,0,0,0],
		[0,2,4,4,2,3,6,1,0,1,1,0],
		[0,9,8,5,8,4,8,2,1,1,4,0],
		[0,6,2,4,6,1,6,6,9,5,6,0],
		[0,1,8,2,6,5,4,2,1,1,4,0],
		[0,0,5,4,9,2,4,1,1,1,0,0],
		[0,0,1,7,3,4,0,1,6,4,1,0],
		[0,0,1,9,3,6,0,4,8,3,1,0],
		[0,1,1,8,4,4,0,0,6,1,0,0],
		[0,0,2,4,6,0,0,0,1,0,0,0],
		[0,0,0,1,1,0,0,0,0,0,0,0]
		]
	
}